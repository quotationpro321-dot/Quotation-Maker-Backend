import { NextFunction, Request, Response } from "express";
import multer from "multer";

import AppError from "../utils/AppError";

interface ISingleImageUploadOptions {
  uploader: multer.Multer;
  fieldName: string;
  fileTooLargeMessage: string;
}

export const createSingleImageUpload =
  ({ uploader, fieldName, fileTooLargeMessage }: ISingleImageUploadOptions) =>
  (req: Request, res: Response, next: NextFunction) => {
    uploader.single(fieldName)(req, res, (err: unknown) => {
      if (err instanceof multer.MulterError) {
        if (err.code === "LIMIT_FILE_SIZE") {
          return next(new AppError(413, fileTooLargeMessage));
        }
        return next(new AppError(400, err.message));
      }
      if (err) {
        return next(err);
      }
      next();
    });
  };
