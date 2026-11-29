import { multerAirlineLogo } from "../config/multer.config";
import { createSingleImageUpload } from "./singleImageUpload.middleware";

export const airlineLogoUpload = createSingleImageUpload({
  uploader: multerAirlineLogo,
  fieldName: "logo",
  fileTooLargeMessage: "Logo must be 2MB or smaller.",
});
