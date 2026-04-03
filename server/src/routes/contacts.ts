import { Router } from "express";
import {
  uploadContacts,
  listContacts,
  deleteContact,
  bulkDeleteContacts,
} from "../controllers/contactController.js";
import { authenticate } from "../middleware/auth.js";
import { apiLimiter } from "../middleware/rateLimiter.js";

const router = Router();

router.use(authenticate);
router.use(apiLimiter);

router.post("/:id/contacts", uploadContacts);
router.get("/:id/contacts", listContacts);
router.delete("/:id/contacts/:contactId", deleteContact);
router.post("/:id/contacts/bulk-delete", bulkDeleteContacts);

export default router;
