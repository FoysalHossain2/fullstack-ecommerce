/**
 * Minimal type declaration for multer v2 (which ships no bundled .d.ts).
 * Replace this file by running `npm i --save-dev @types/multer` once
 * the execution-policy issue on this machine is resolved.
 */
declare module "multer" {
  import type { Request, RequestHandler } from "express";

  type StorageEngine = {
    _handleFile(req: Request, file: Express.Multer.File, cb: (error?: Error, info?: Partial<Express.Multer.File>) => void): void;
    _removeFile(req: Request, file: Express.Multer.File, cb: (error: Error | null) => void): void;
  };

  interface Options {
    dest?: string;
    storage?: StorageEngine;
    limits?: {
      fieldNameSize?: number;
      fieldSize?: number;
      fields?: number;
      fileSize?: number;
      files?: number;
      parts?: number;
      headerPairs?: number;
    };
    preservePath?: boolean;
    fileFilter?(req: Request, file: Express.Multer.File, callback: (error: Error | null, acceptFile: boolean) => void): void;
  }

  interface Multer {
    single(fieldname: string): RequestHandler;
    array(fieldname: string, maxCount?: number): RequestHandler;
    fields(fields: Array<{ name: string; maxCount?: number }>): RequestHandler;
    none(): RequestHandler;
    any(): RequestHandler;
  }

  interface MulterConstructor {
    (options?: Options): Multer;
    memoryStorage(): StorageEngine;
    diskStorage(options: { destination?: string | ((req: Request, file: Express.Multer.File, cb: (error: Error | null, destination: string) => void) => void); filename?: (req: Request, file: Express.Multer.File, cb: (error: Error | null, filename: string) => void) => void }): StorageEngine;
  }

  const multer: MulterConstructor;
  export = multer;
}
