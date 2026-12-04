import type { Role } from "../models/user.model.js";

declare global {
  namespace Express {
    interface Request {
      /** Set by authenticate middleware. */
      user?: { id: string; roles: Role[] };
      /** Set by validate middleware. Read it with getValidated<T>(req). */
      validated: unknown;
      /** Set by multer middleware. */
      files?: Multer.File[] | { [fieldname: string]: Multer.File[] };
      file?: Multer.File;
    }

    // Minimal Multer namespace so upload middleware types resolve without @types/multer.
    namespace Multer {
      interface File {
        fieldname: string;
        originalname: string;
        encoding: string;
        mimetype: string;
        size: number;
        buffer: Buffer;
        destination?: string;
        filename?: string;
        path?: string;
      }
    }
  }
}

export {};
