import mongoose, { Model } from "mongoose";

export interface IAirline {
  iata: string;
  name: string;
  country?: string;
  /** Bundled `/airlines/xx.png` path or an absolute Cloudinary URL. */
  logoPath: string;
  /** Set only for logos uploaded to Cloudinary; used for cleanup. */
  logoPublicId?: string;
}

const airlineSchema = new mongoose.Schema<IAirline>(
  {
    iata: { type: String, required: true, unique: true, uppercase: true, trim: true },
    name: { type: String, required: true },
    country: { type: String },
    logoPath: { type: String, required: true },
    logoPublicId: { type: String },
  },
  { versionKey: false, timestamps: true },
);

export const Airline: Model<IAirline> =
  mongoose.models.Airline ?? mongoose.model<IAirline>("Airline", airlineSchema);
