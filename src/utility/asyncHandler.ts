import type { RequestHandler } from "express";

type AsyncRequestHandler = (
  ...args: Parameters<RequestHandler>
) => Promise<unknown>;


const asyncHandler = (
  handler: AsyncRequestHandler
): RequestHandler => {
  return (req, res, next) => {
    handler(req, res, next).catch(next);
  };
};

export default asyncHandler;
