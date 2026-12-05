// SPDX-FileCopyrightText: 2026 HaUI-ImplSolution
// SPDX-License-Identifier: Apache-2.0
// data is what the core said about a refusal: the problems of a model file or the reason of a conflict.
export class ApiError extends Error {
  constructor(public readonly status: number, public readonly errorCode: string, message: string,
    public readonly data?: unknown) {
    super(message);
  }
}
