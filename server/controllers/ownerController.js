import imagekit from "../configs/imageKit.js";
import Booking from "../models/Booking.js";
import Car from "../models/Car.js";
import User from "../models/User.js";
import HomePageSettings from "../models/HomePageSettings.js";
import fs from "fs";

const uploadOptimizedImage = async (imageFile, folder, width) => {
    const fileBuffer = fs.readFileSync(imageFile.path)
    const response = await imagekit.upload({
        file: fileBuffer,
        fileName: imageFile.originalname,
        folder
    })

    return imagekit.url({
        path : response.filePath,
        transformation : [
            { width: String(width) },
            { quality: 'auto' },
            { format: 'webp' }
        ]
    });
}


// API to Change Role of User
export const changeRoleToOwner = async (req, res)=>{
    try {
        const {_id} = req.user;
        await User.findByIdAndUpdate(_id, {role: "owner"})
        res.json({success: true, message: "Now you can list cars"})
    } catch (error) {
        console.log(error.message);
        res.json({success: false, message: error.message})
    }
}

// API to List Car

export const addCar = async (req, res)=>{
    try {
        const {_id} = req.user;
        let car = JSON.parse(req.body.carData);
        const imageFile = req.file;

        const image = await uploadOptimizedImage(imageFile, '/cars', 1280);
        await Car.create({...car, owner: _id, image})

        res.json({success: true, message: "Car Added"})

    } catch (error) {
        console.log(error.message);
        res.json({success: false, message: error.message})
    }
}

// API to List Owner Cars
export const getOwnerCars = async (req, res)=>{
    try {
        const {_id} = req.user;
        const cars = await Car.find({owner: _id })
        res.json({success: true, cars})
    } catch (error) {
        console.log(error.message);
        res.json({success: false, message: error.message})
    }
}

// API to Toggle Car Availability
export const toggleCarAvailability = async (req, res) =>{
    try {
        const {_id} = req.user;
        const {carId} = req.body
        const car = await Car.findById(carId)

        // Checking is car belongs to the user
        if(car.owner.toString() !== _id.toString()){
            return res.json({ success: false, message: "Unauthorized" });
        }

        car.isAvaliable = !car.isAvaliable;
        await car.save()

        res.json({success: true, message: "Availability Toggled"})
    } catch (error) {
        console.log(error.message);
        res.json({success: false, message: error.message})
    }
}

// Api to delete a car
export const deleteCar = async (req, res) =>{
    try {
        const {_id} = req.user;
        const {carId} = req.body
        const car = await Car.findById(carId)

        // Checking is car belongs to the user
        if(car.owner.toString() !== _id.toString()){
            return res.json({ success: false, message: "Unauthorized" });
        }

        car.owner = null;
        car.isAvaliable = false;

        await car.save()

        res.json({success: true, message: "Car Removed"})
    } catch (error) {
        console.log(error.message);
        res.json({success: false, message: error.message})
    }
}

// API to get Dashboard Data
export const getDashboardData = async (req, res) =>{
    try {
        const { _id, role } = req.user;

        if(role !== 'owner'){
            return res.json({ success: false, message: "Unauthorized" });
        }

        const cars = await Car.find({owner: _id})
        const bookings = await Booking.find({ owner: _id }).populate('car').sort({ createdAt: -1 });

        const pendingBookings = await Booking.find({owner: _id, status: "pending" })
        const completedBookings = await Booking.find({owner: _id, status: "confirmed" })

        // Calculate monthlyRevenue from bookings where status is confirmed
        const monthlyRevenue = bookings.slice().filter(booking => booking.status === 'confirmed').reduce((acc, booking)=> acc + booking.price, 0)

        const dashboardData = {
            totalCars: cars.length,
            totalBookings: bookings.length,
            pendingBookings: pendingBookings.length,
            completedBookings: completedBookings.length,
            recentBookings: bookings.slice(0,3),
            monthlyRevenue
        }

        res.json({ success: true, dashboardData });

    } catch (error) {
        console.log(error.message);
        res.json({success: false, message: error.message})
    }
}

// API to update user image

export const updateUserImage = async (req, res)=>{
    try {
        const { _id } = req.user;

        const imageFile = req.file;

        const image = await uploadOptimizedImage(imageFile, '/users', 400);

        await User.findByIdAndUpdate(_id, {image});
        res.json({success: true, message: "Image Updated" })

    } catch (error) {
        console.log(error.message);
        res.json({success: false, message: error.message})
    }
}

// API to update owner car details
export const updateCarDetails = async (req, res) =>{
    try {
        const { _id } = req.user;
        const { carId, category, pricePerDay } = req.body;

        const car = await Car.findById(carId);

        if (!car) {
            return res.json({ success: false, message: "Car not found" });
        }

        if (car.owner.toString() !== _id.toString()) {
            return res.json({ success: false, message: "Unauthorized" });
        }

        if (category) {
            car.category = category;
        }

        if (pricePerDay !== undefined) {
            car.pricePerDay = Number(pricePerDay);
        }

        await car.save();

        res.json({ success: true, message: "Car details updated", car });
    } catch (error) {
        console.log(error.message);
        res.json({success: false, message: error.message})
    }
}

// API to update owner car image
export const updateCarImage = async (req, res) =>{
    try {
        const { _id } = req.user;
        const { carId } = req.body;
        const imageFile = req.file;

        if (!imageFile) {
            return res.json({ success: false, message: "Image is required" });
        }

        const car = await Car.findById(carId);

        if (!car) {
            return res.json({ success: false, message: "Car not found" });
        }

        if (car.owner.toString() !== _id.toString()) {
            return res.json({ success: false, message: "Unauthorized" });
        }

        const image = await uploadOptimizedImage(imageFile, '/cars', 1280);
        car.image = image;
        await car.save();

        res.json({ success: true, message: "Car image updated", car });
    } catch (error) {
        console.log(error.message);
        res.json({success: false, message: error.message})
    }
}

// API to update homepage hero cover image
export const updateHomePageCoverImage = async (req, res)=>{
    try {
        const { role } = req.user;

        if (role !== 'owner') {
            return res.json({ success: false, message: "Unauthorized" });
        }

        const imageFile = req.file;

        if (!imageFile) {
            return res.json({ success: false, message: "Image is required" });
        }

        const optimizedImageUrl = await uploadOptimizedImage(imageFile, '/homepage', 1600);

        const settings = await HomePageSettings.findOneAndUpdate(
            { key: "main" },
            { heroCoverImage: optimizedImageUrl },
            { new: true, upsert: true }
        )

        res.json({success: true, message: "Homepage cover updated", settings })

    } catch (error) {
        console.log(error.message);
        res.json({success: false, message: error.message})
    }
}

// API to update homepage hero gallery images
export const updateHomePageGalleryImages = async (req, res)=>{
    try {
        const { role } = req.user;

        if (role !== 'owner') {
            return res.json({ success: false, message: "Unauthorized" });
        }

        const imageFiles = req.files || [];

        if (imageFiles.length === 0) {
            return res.json({ success: false, message: "At least one image is required" });
        }

        const heroGalleryImages = await Promise.all(
            imageFiles.map((imageFile) => uploadOptimizedImage(imageFile, '/homepage/gallery', 1400))
        )

        const settings = await HomePageSettings.findOneAndUpdate(
            { key: "main" },
            { heroGalleryImages },
            { new: true, upsert: true }
        )

        res.json({ success: true, message: "Homepage gallery updated", settings })

    } catch (error) {
        console.log(error.message);
        res.json({success: false, message: error.message})
    }
}
