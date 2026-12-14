// SPDX-FileCopyrightText: 2026 HaUI-ImplSolution
// SPDX-License-Identifier: Apache-2.0
import React from 'react';

// `GET /api/v1/models`: the method as a badge, the path as code.
export default function ApiEndpoint({method, path}) {
  return (
    <span className="dx-endpoint">
      <span className={`dx-method dx-method--${method.toLowerCase()}`}>{method}</span>
      <code>{path}</code>
    </span>
  );
}
