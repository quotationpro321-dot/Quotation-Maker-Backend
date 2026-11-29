import { multerProfileAvatar } from "../config/multer.config";
import { createSingleImageUpload } from "./singleImageUpload.middleware";

export const profileAvatarUpload = createSingleImageUpload({
  uploader: multerProfileAvatar,
  fieldName: "avatar",
  fileTooLargeMessage: "Image must be 1MB or smaller.",
});
