const express = require('express');
const router = express.Router();

const { 
    createStation,
    getAllStations,
    getStationById,
    updateStation,
    deleteStation,
    getStationsByLocation,
    getOwnerStations,
    getPendingStations,
    verifyStation 
} = require('../controllers/stationController');
const { auth, isOwner, isAdmin } = require('../middlewares/Auth');


router.post('/addStation',auth,isOwner,createStation);
router.get('/getAllStations',getAllStations);
router.get('/owner-stations', auth, isOwner, getOwnerStations);
router.get('/pending', auth, isAdmin, getPendingStations);
router.put('/verify/:id', auth, isAdmin, verifyStation);
router.get('/getStationById/:id',getStationById);
router.post('/updateStation/:id',auth,isOwner,updateStation);
router.delete('/deleteStation/:id',auth,isOwner,deleteStation);
router.delete('/admin/deleteStation/:id', auth, isAdmin, deleteStation);
router.post('/getStationByLocation',getStationsByLocation);


module.exports = router;