import { Router, type IRouter } from "express";
import healthRouter from "./health";
import propertiesRouter from "./properties";
import leadsRouter from "./leads";
import adminRouter from "./admin";
import storageRouter from "./storage";

const router: IRouter = Router();

router.use(healthRouter);
router.use(propertiesRouter);
router.use(leadsRouter);
router.use(adminRouter);
router.use(storageRouter);

export default router;
