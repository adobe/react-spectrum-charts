/*
 * Copyright 2026 Adobe. All rights reserved.
 * This file is licensed to you under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License. You may obtain a copy
 * of the License at http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software distributed under
 * the License is distributed on an "AS IS" BASIS, WITHOUT WARRANTIES OR REPRESENTATIONS
 * OF ANY KIND, either express or implied. See the License for the specific language
 * governing permissions and limitations under the License.
 */

/*
 * Adapted from fmin 0.0.2 (https://github.com/benfred/fmin), which carries this notice:
 *
 * Copyright 2016, Ben Frederickson
 * All rights reserved.
 *
 * Redistribution and use in source and binary forms, with or without modification,
 * are permitted provided that the following conditions are met:
 *
 * * Redistributions of source code must retain the above copyright notice, this
 *   list of conditions and the following disclaimer.
 *
 * * Redistributions in binary form must reproduce the above copyright notice,
 *   this list of conditions and the following disclaimer in the documentation
 *   and/or other materials provided with the distribution.
 *
 * * Neither the name of the author nor the names of contributors may be used to
 *   endorse or promote products derived from this software without specific prior
 *   written permission.
 *
 * THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS" AND
 * ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED
 * WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE
 * DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT OWNER OR CONTRIBUTORS BE LIABLE FOR
 * ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES
 * (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES;
 * LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON
 * ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT
 * (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF THIS
 * SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.
 */

type Vertex = number[] & { fx: number };

export type NelderMeadParams = {
  maxIterations?: number;
  minErrorDelta?: number;
};

const RHO = 1;
const CHI = 2;
const PSI = -0.5;
const SIGMA = 0.5;

const weightedSum = (ret: number[], w1: number, v1: number[], w2: number, v2: number[]) => {
  for (let j = 0; j < ret.length; ++j) {
    ret[j] = w1 * v1[j] + w2 * v2[j];
  }
};

const toVertex = (point: number[], f: (x: number[]) => number): Vertex => {
  const vertex = point as Vertex;
  vertex.fx = f(point);
  return vertex;
};

const initializeSimplex = (f: (x: number[]) => number, x0: number[]): Vertex[] => {
  const simplex: Vertex[] = [toVertex(x0, f)];
  for (let i = 0; i < x0.length; ++i) {
    const point = x0.slice();
    point[i] = point[i] ? point[i] * 1.05 : 0.001;
    simplex.push(toVertex(point, f));
  }
  return simplex;
};

const getMaxDiff = (simplex: Vertex[], n: number) => {
  let maxDiff = 0;
  for (let i = 0; i < n; ++i) {
    maxDiff = Math.max(maxDiff, Math.abs(simplex[0][i] - simplex[1][i]));
  }
  return maxDiff;
};

const setCentroid = (centroid: number[], simplex: Vertex[], n: number) => {
  for (let i = 0; i < n; ++i) {
    centroid[i] = 0;
    for (let j = 0; j < n; ++j) {
      centroid[i] += simplex[j][i];
    }
    centroid[i] /= n;
  }
};

type Objective = (x: number[]) => number;
type Workspace = { centroid: number[]; reflected: Vertex; contracted: Vertex; expanded: Vertex };

const replaceWorst = (simplex: Vertex[], value: Vertex) => {
  const worst = simplex.at(-1) as Vertex;
  for (let i = 0; i < value.length; i++) {
    worst[i] = value[i];
  }
  worst.fx = value.fx;
};

const contract = (f: Objective, simplex: Vertex[], { centroid, reflected, contracted }: Workspace): boolean => {
  const worst = simplex.at(-1) as Vertex;
  let improved: boolean;
  if (reflected.fx > worst.fx) {
    weightedSum(contracted, 1 + PSI, centroid, -PSI, worst);
    contracted.fx = f(contracted);
    improved = contracted.fx < worst.fx;
  } else {
    weightedSum(contracted, 1 - PSI * RHO, centroid, PSI * RHO, worst);
    contracted.fx = f(contracted);
    improved = contracted.fx < reflected.fx;
  }
  if (improved) replaceWorst(simplex, contracted);
  return improved;
};

const shrink = (f: Objective, simplex: Vertex[]) => {
  for (let i = 1; i < simplex.length; ++i) {
    weightedSum(simplex[i], 1 - SIGMA, simplex[0], SIGMA, simplex[i]);
    simplex[i].fx = f(simplex[i]);
  }
};

const step = (f: Objective, simplex: Vertex[], workspace: Workspace) => {
  const n = simplex.length - 1;
  const worst = simplex[n];
  const { centroid, reflected, expanded } = workspace;
  weightedSum(reflected, 1 + RHO, centroid, -RHO, worst);
  reflected.fx = f(reflected);

  if (reflected.fx < simplex[0].fx) {
    weightedSum(expanded, 1 + CHI, centroid, -CHI, worst);
    expanded.fx = f(expanded);
    replaceWorst(simplex, expanded.fx < reflected.fx ? expanded : reflected);
  } else if (reflected.fx >= simplex[n - 1].fx) {
    if (!contract(f, simplex, workspace)) shrink(f, simplex);
  } else {
    replaceWorst(simplex, reflected);
  }
};

/**
 * Minimizes a function using the downhill simplex method.
 * @param f
 * @param x0
 * @param parameters
 * @returns minimum value and the point where it was found
 */
export const nelderMead = (
  f: Objective,
  x0: number[],
  parameters: NelderMeadParams = {}
): { fx: number; x: number[] } => {
  const maxIterations = parameters.maxIterations || x0.length * 200;
  const minErrorDelta = parameters.minErrorDelta || 1e-6;
  const minTolerance = parameters.minErrorDelta || 1e-5;

  const n = x0.length;
  const simplex = initializeSimplex(f, x0);
  const sortOrder = (a: Vertex, b: Vertex) => a.fx - b.fx;
  const workspace: Workspace = {
    centroid: x0.slice(),
    reflected: x0.slice() as Vertex,
    contracted: x0.slice() as Vertex,
    expanded: x0.slice() as Vertex,
  };

  for (let iteration = 0; iteration < maxIterations; ++iteration) {
    simplex.sort(sortOrder);
    if (Math.abs(simplex[0].fx - simplex[n].fx) < minErrorDelta && getMaxDiff(simplex, n) < minTolerance) {
      break;
    }
    setCentroid(workspace.centroid, simplex, n);
    step(f, simplex, workspace);
  }

  simplex.sort(sortOrder);
  return { fx: simplex[0].fx, x: simplex[0] };
};

/**
 * Finds a zero of a function between two points where the function has opposite signs.
 * @param f
 * @param a
 * @param b
 * @returns x where f(x) is approximately zero
 */
export const bisect = (f: (x: number) => number, a: number, b: number): number => {
  const maxIterations = 100;
  const tolerance = 1e-10;
  const fA = f(a);
  const fB = f(b);
  let delta = b - a;

  if (fA * fB > 0) {
    throw new Error('Initial bisect points must have opposite signs');
  }

  if (fA === 0) return a;
  if (fB === 0) return b;

  for (let i = 0; i < maxIterations; ++i) {
    delta /= 2;
    const mid = a + delta;
    const fMid = f(mid);

    if (fMid * fA >= 0) {
      a = mid;
    }

    if (Math.abs(delta) < tolerance || fMid === 0) {
      return mid;
    }
  }
  return a + delta;
};
