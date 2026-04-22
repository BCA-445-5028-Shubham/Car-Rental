import express from "express";
import { protect } from "../middleware/auth.js";
import { addCar, changeRoleToOwner, deleteCar, getDashboardData, getOwnerCars, toggleCarAvailability, updateCarDetails, updateCarImage, updateHomePageCoverImage, updateHomePageGalleryImages, updateUserImage } from "../controllers/ownerController.js";
import upload from "../middleware/multer.js";

const ownerRouter = express.Router();

ownerRouter.post("/change-role", protect, changeRoleToOwner)
ownerRouter.post("/add-car", upload.single("image"), protect, addCar)
ownerRouter.get("/cars", protect, getOwnerCars)
ownerRouter.post("/update-car-image", upload.single("image"), protect, updateCarImage)
ownerRouter.post("/update-car-details", protect, updateCarDetails)
ownerRouter.post("/toggle-car", protect, toggleCarAvailability)
ownerRouter.post("/delete-car", protect, deleteCar)

ownerRouter.get('/dashboard', protect, getDashboardData)
ownerRouter.post('/update-image', upload.single("image"), protect, updateUserImage)
ownerRouter.post('/update-home-cover', upload.single("image"), protect, updateHomePageCoverImage)
ownerRouter.post('/update-home-gallery', upload.array("images", 10), protect, updateHomePageGalleryImages)

export default ownerRouter;
