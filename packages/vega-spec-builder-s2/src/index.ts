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

// S2-specific version of vega-spec-builder
// Only exports modules for components included in react-spectrum-charts-s2
export * from './chartSpecBuilder.js';
export * from './specUtils.js';
export * from './types/index.js';
export * from './updateClasses/index.js';
export * from './expressionFunctions/index.js';
export * from './vegaEmbedUtils.js';
export { getLineHoverPoint } from './line/adaptiveHoverUtils.js';
