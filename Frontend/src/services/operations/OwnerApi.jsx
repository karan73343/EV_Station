import { toast } from "react-toastify";
import { setLoading } from "../../slices/profileSlice";
import { apiConnector } from "../apiconnector";
import { stationEndpoints,stationMasterEndpoints  } from "../api";
 
const {
  ADD_STATION
} = stationEndpoints;

export function addingStation(station,token) {
    return async (dispatch) => {
      const toastId = toast.loading("Loading...");
      dispatch(setLoading(true));
      console.log("object  from woner pai",station)
      const {
        name,
        companyName,
        ownerType,
        address,
        latitude,
        longitude,
        totalSlots,
        contact,
        district,
        state,
        pincode,
    }=station;
      try {
        const response = await apiConnector(
            "POST",
            ADD_STATION,
            {
              name,
              companyName,
              ownerType,
              address: address +" " + district +" "+ state+" " + pincode,
              city: district,
              state: state,
              zipCode: pincode,
              latitude,
              longitude,
              totalSlots,
              contact,
            },
            {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json", // optional but good to include
            }
          );
          
        console.log("Adding Station API RESPONSE............", response);

        if (!response?.data?.success) {
          throw new Error(response?.data?.message || "Station add request failed");
         
        }
        toast.success("Station Added successfully! Pending Admin Approval.");
        dispatch(setLoading(false));
        toast.dismiss(toastId);
        return response?.data;
      } catch (error) {
        console.log("Adding Station ERROR............", error);
        toast.error("Adding Station Failed");
        dispatch(setLoading(false));
        toast.dismiss(toastId);
        throw error;
      }
    };
  }



  export function addEmployees(newEmployee,token) {
    return async (dispatch) => {
      const toastId = toast.loading("Loading...");
      dispatch(setLoading(true));
        const payload = {
          ...newEmployee,
          accountType: "STATIONMASTER",
          dateOfBirth: newEmployee.dateOfBirth ? new Date(newEmployee.dateOfBirth) : null,
        };
        console.log("object  from Add Employee", payload)
      try {
        const response = await apiConnector(
            "POST",
            stationMasterEndpoints.STATIONMASTER_REGISTER_API,
              payload,
            {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json", // optional but good to include
            }
          );
          
        console.log("Adding EMployees API RESPONSE............", response);
  
        if (!response?.data?.success) {
          throw new Error(response?.data?.message || "Employee add request failed");
         
        }
        toast.success("Employee Added");
        return response;
        
      } catch (error) {
        console.log("Adding Employee ERROR............", error.message, error.response?.data);
        toast.error(error.response?.data?.message || error.message || "Adding Employee Failed");
        throw error;
      } finally {
        dispatch(setLoading(false));
        toast.dismiss(toastId);
      }
    };
  }