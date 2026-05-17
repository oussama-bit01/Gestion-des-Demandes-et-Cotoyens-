import { NextFunction , Request , Response} from "express";
import { HttpException } from "../exceptions/root";

/* export const errorMiddlewares = (error: HttpException ,req:Request , res:Response ,next: NextFunction) => {
    res.status(error.statusCode).json({
        message: error.message,
        errorCode: error.errorCode,
        errors : error.errors
    })
}
 */
export const errorMiddlewares = (error: HttpException, req: Request, res: Response, next: NextFunction) => {
    console.log("ERROR:", error)
    console.log("STATUS:", error.statusCode)
    res.status(error.statusCode).json({
        message: error.message,
        errorCode: error.errorCode,
        errors: error.errors
    })
}