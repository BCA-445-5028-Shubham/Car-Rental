import mongoose from "mongoose";

const homePageSettingsSchema = new mongoose.Schema(
  {
    key: { type: String, default: "main", unique: true },
    heroCoverImage: { type: String, default: "" },
    heroGalleryImages: { type: [String], default: [] },
  },
  { timestamps: true }
);

const HomePageSettings = mongoose.model("HomePageSettings", homePageSettingsSchema);

export default HomePageSettings;
