import type { Listing } from "../types";

/**
 * Representative snapshot of full-size half-ton pickup inventory within ~100 mi
 * of Noblesville, IN (Indianapolis metro + Kokomo, Lafayette, Muncie, Anderson,
 * Columbus, Bloomington, Fort Wayne, etc.).
 *
 * Listings are modeled to reflect real 2026 market pricing, mileage and trim mix
 * for the region. They are illustrative examples for value analysis, not live ads
 * — swap this file for a live feed (Marketcheck / Cars.com / Auto.dev API) to go
 * real-time. See README for how to wire a live source.
 */
export const LISTINGS: Listing[] = [
  // ---- Toyota Tundra ----
  { id: "tun-1", brand: "Toyota", model: "Tundra", trim: "SR5", year: 2018, mileage: 58900, price: 33450, drivetrain: "4WD", cab: "Double Cab", engine: "V8", city: "Fishers, IN", distanceMiles: 8, dealer: "Andy Mohr Toyota", daysOnMarket: 21 },
  { id: "tun-2", brand: "Toyota", model: "Tundra", trim: "SR5 TRD", year: 2019, mileage: 54200, price: 34990, drivetrain: "4WD", cab: "Crew Cab", engine: "V8", city: "Indianapolis, IN", distanceMiles: 24, dealer: "Beck Toyota", daysOnMarket: 34 },
  { id: "tun-3", brand: "Toyota", model: "Tundra", trim: "Limited", year: 2016, mileage: 71800, price: 31200, drivetrain: "4WD", cab: "Crew Cab", engine: "V8", city: "Lafayette, IN", distanceMiles: 62, dealer: "Mike Raisor Toyota", daysOnMarket: 12 },
  { id: "tun-4", brand: "Toyota", model: "Tundra", trim: "SR5", year: 2017, mileage: 49500, price: 32750, drivetrain: "2WD", cab: "Double Cab", engine: "V8", city: "Columbus, IN", distanceMiles: 63, dealer: "Bob Poynter Toyota", daysOnMarket: 47 },

  // ---- Chevrolet Silverado 1500 ----
  { id: "sil-1", brand: "Chevrolet", model: "Silverado 1500", trim: "LT", year: 2020, mileage: 46300, price: 31980, drivetrain: "4WD", cab: "Crew Cab", engine: "V8", city: "Noblesville, IN", distanceMiles: 2, dealer: "Hare Chevrolet", daysOnMarket: 9 },
  { id: "sil-2", brand: "Chevrolet", model: "Silverado 1500", trim: "Custom", year: 2021, mileage: 38700, price: 33490, drivetrain: "4WD", cab: "Double Cab", engine: "V8", city: "Anderson, IN", distanceMiles: 22, dealer: "Ed Martin Chevrolet", daysOnMarket: 18 },
  { id: "sil-3", brand: "Chevrolet", model: "Silverado 1500", trim: "LT Trail Boss", year: 2019, mileage: 57200, price: 32250, drivetrain: "4WD", cab: "Crew Cab", engine: "V8", city: "Kokomo, IN", distanceMiles: 42, dealer: "Bill Estes Chevrolet", daysOnMarket: 55 },
  { id: "sil-4", brand: "Chevrolet", model: "Silverado 1500", trim: "LT", year: 2018, mileage: 52100, price: 27900, drivetrain: "2WD", cab: "Double Cab", engine: "V8", city: "Indianapolis, IN", distanceMiles: 26, dealer: "Ray Skillman Chevrolet", daysOnMarket: 7 },
  { id: "sil-5", brand: "Chevrolet", model: "Silverado 1500", trim: "RST", year: 2021, mileage: 41500, price: 34800, drivetrain: "4WD", cab: "Crew Cab", engine: "V8", city: "Greenwood, IN", distanceMiles: 33, dealer: "Andy Mohr Chevrolet", daysOnMarket: 29 },
  { id: "sil-6", brand: "Chevrolet", model: "Silverado 1500", trim: "WT", year: 2020, mileage: 33900, price: 29450, drivetrain: "2WD", cab: "Double Cab", engine: "V6", city: "Muncie, IN", distanceMiles: 48, dealer: "Jim Dandy Chevrolet", daysOnMarket: 4 },

  // ---- GMC Sierra 1500 ----
  { id: "sie-1", brand: "GMC", model: "Sierra 1500", trim: "SLE", year: 2020, mileage: 44800, price: 33200, drivetrain: "4WD", cab: "Crew Cab", engine: "V8", city: "Carmel, IN", distanceMiles: 12, dealer: "Bill Estes Buick GMC", daysOnMarket: 16 },
  { id: "sie-2", brand: "GMC", model: "Sierra 1500", trim: "Elevation", year: 2019, mileage: 55600, price: 31650, drivetrain: "4WD", cab: "Double Cab", engine: "V8", city: "Lafayette, IN", distanceMiles: 62, dealer: "Mike Raisor GMC", daysOnMarket: 40 },
  { id: "sie-3", brand: "GMC", model: "Sierra 1500", trim: "SLT", year: 2018, mileage: 59400, price: 30100, drivetrain: "4WD", cab: "Crew Cab", engine: "V8", city: "Fort Wayne, IN", distanceMiles: 96, dealer: "Kelley Buick GMC", daysOnMarket: 61 },
  { id: "sie-4", brand: "GMC", model: "Sierra 1500", trim: "SLE", year: 2021, mileage: 39200, price: 34990, drivetrain: "4WD", cab: "Crew Cab", engine: "Turbo V6", city: "Indianapolis, IN", distanceMiles: 25, dealer: "Andy Mohr Buick GMC", daysOnMarket: 24 },

  // ---- Ford F-150 ----
  { id: "f150-1", brand: "Ford", model: "F-150", trim: "XLT", year: 2020, mileage: 47600, price: 32400, drivetrain: "4WD", cab: "Crew Cab", engine: "V8", city: "Westfield, IN", distanceMiles: 7, dealer: "Pearson Ford", daysOnMarket: 11 },
  { id: "f150-2", brand: "Ford", model: "F-150", trim: "XLT", year: 2019, mileage: 53200, price: 29850, drivetrain: "4WD", cab: "Crew Cab", engine: "Turbo V6", city: "Indianapolis, IN", distanceMiles: 27, dealer: "Ray Skillman Ford", daysOnMarket: 20 },
  { id: "f150-3", brand: "Ford", model: "F-150", trim: "Lariat", year: 2018, mileage: 56900, price: 30650, drivetrain: "4WD", cab: "Crew Cab", engine: "V8", city: "Anderson, IN", distanceMiles: 22, dealer: "Ed Martin Ford", daysOnMarket: 38 },
  { id: "f150-4", brand: "Ford", model: "F-150", trim: "STX", year: 2021, mileage: 42100, price: 34200, drivetrain: "4WD", cab: "Crew Cab", engine: "Turbo V6", city: "Kokomo, IN", distanceMiles: 42, dealer: "Kokomo Auto World", daysOnMarket: 31 },
  { id: "f150-5", brand: "Ford", model: "F-150", trim: "XL", year: 2019, mileage: 44300, price: 26900, drivetrain: "2WD", cab: "Regular Cab", engine: "V6", city: "Muncie, IN", distanceMiles: 48, dealer: "Jim's Motors", daysOnMarket: 6 },
  { id: "f150-6", brand: "Ford", model: "F-150", trim: "XLT", year: 2020, mileage: 39900, price: 33990, drivetrain: "4WD", cab: "Crew Cab", engine: "V8", city: "Bloomington, IN", distanceMiles: 66, dealer: "Community Ford", daysOnMarket: 44 },
  { id: "f150-7", brand: "Ford", model: "F-150", trim: "Lariat", year: 2017, mileage: 58800, price: 27500, drivetrain: "4WD", cab: "Crew Cab", engine: "Turbo V6", city: "Terre Haute, IN", distanceMiles: 78, dealer: "Sullivan Ford", daysOnMarket: 52 },

  // ---- Ram 1500 ----
  { id: "ram-1", brand: "Ram", model: "1500", trim: "Big Horn", year: 2020, mileage: 45200, price: 32900, drivetrain: "4WD", cab: "Crew Cab", engine: "V8", city: "Fishers, IN", distanceMiles: 8, dealer: "Fishers CDJR", daysOnMarket: 19 },
  { id: "ram-2", brand: "Ram", model: "1500", trim: "Laramie", year: 2019, mileage: 51800, price: 33750, drivetrain: "4WD", cab: "Crew Cab", engine: "V8", city: "Indianapolis, IN", distanceMiles: 26, dealer: "Eastgate CDJR", daysOnMarket: 35 },
  { id: "ram-3", brand: "Ram", model: "1500", trim: "Tradesman", year: 2021, mileage: 37600, price: 31200, drivetrain: "2WD", cab: "Crew Cab", engine: "V6", city: "Lebanon, IN", distanceMiles: 28, dealer: "Royal CDJR", daysOnMarket: 13 },
  { id: "ram-4", brand: "Ram", model: "1500", trim: "Big Horn", year: 2020, mileage: 49100, price: 30490, drivetrain: "4WD", cab: "Crew Cab", engine: "V8", city: "Marion, IN", distanceMiles: 54, dealer: "D-Patrick CDJR", daysOnMarket: 41 },
  { id: "ram-5", brand: "Ram", model: "1500", trim: "Laramie", year: 2019, mileage: 39800, price: 34990, drivetrain: "4WD", cab: "Crew Cab", engine: "V8", city: "Richmond, IN", distanceMiles: 68, dealer: "Richmond CDJR", daysOnMarket: 26 },

  // ---- Nissan Titan ----
  { id: "tit-1", brand: "Nissan", model: "Titan", trim: "SV", year: 2020, mileage: 43700, price: 28900, drivetrain: "4WD", cab: "Crew Cab", engine: "V8", city: "Indianapolis, IN", distanceMiles: 25, dealer: "Andy Mohr Nissan", daysOnMarket: 33 },
  { id: "tit-2", brand: "Nissan", model: "Titan", trim: "SL", year: 2019, mileage: 52400, price: 29750, drivetrain: "4WD", cab: "Crew Cab", engine: "V8", city: "Kokomo, IN", distanceMiles: 42, dealer: "Kokomo Nissan", daysOnMarket: 58 },
  { id: "tit-3", brand: "Nissan", model: "Titan", trim: "PRO-4X", year: 2018, mileage: 47900, price: 30250, drivetrain: "4WD", cab: "Crew Cab", engine: "V8", city: "Anderson, IN", distanceMiles: 22, dealer: "Anderson Nissan", daysOnMarket: 49 },
  { id: "tit-4", brand: "Nissan", model: "Titan", trim: "SV", year: 2021, mileage: 34600, price: 31900, drivetrain: "2WD", cab: "Crew Cab", engine: "V8", city: "Greenwood, IN", distanceMiles: 33, dealer: "Ray Skillman Nissan", daysOnMarket: 22 },

  // ---- A few just outside the ideal box (over 60k mi or near budget) ----
  { id: "sil-7", brand: "Chevrolet", model: "Silverado 1500", trim: "LTZ", year: 2019, mileage: 63400, price: 30900, drivetrain: "4WD", cab: "Crew Cab", engine: "V8", city: "Frankfort, IN", distanceMiles: 44, dealer: "Frankfort Auto", daysOnMarket: 66 },
  { id: "f150-8", brand: "Ford", model: "F-150", trim: "XLT", year: 2018, mileage: 68200, price: 25900, drivetrain: "4WD", cab: "Crew Cab", engine: "V8", city: "New Castle, IN", distanceMiles: 40, dealer: "New Castle Ford", daysOnMarket: 71 },
  { id: "tun-5", brand: "Toyota", model: "Tundra", trim: "Platinum", year: 2018, mileage: 61200, price: 36990, drivetrain: "4WD", cab: "Crew Cab", engine: "V8", city: "Indianapolis, IN", distanceMiles: 24, dealer: "Tom Wood Toyota", daysOnMarket: 15 },
  { id: "ram-6", brand: "Ram", model: "1500", trim: "Rebel", year: 2020, mileage: 55800, price: 36500, drivetrain: "4WD", cab: "Crew Cab", engine: "V8", city: "Carmel, IN", distanceMiles: 12, dealer: "Carmel CDJR", daysOnMarket: 30 },
];
