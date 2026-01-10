/* eslint-disable no-unused-vars */
import axios from "axios";
import { useEffect, useState } from "react";
import { MAP_URL } from "../constants/app";

const UseAddressVN = () => {
  const [provinces, setProvinces] = useState([]);
  const [wards, setWards] = useState([]);
  const [selectedProvinceCode, setSelectedProvinceCode] = useState("");
  const [selectedWardCode, setSelectedWardCode] = useState("");

  useEffect(() => {
    axios
      .get(`${MAP_URL}/new-provinces?page=1&limit=200`)
      .then((res) => setProvinces(res?.data?.data));
  }, []);
  console.log(provinces);

  useEffect(() => {
    if (selectedProvinceCode) {
      axios
        .get(`${MAP_URL}/new-provinces/${selectedProvinceCode}/wards?page=1&limit=200`)
        .then((res) => setWards(res?.data?.data));
    }
    setSelectedWardCode("");
  }, [selectedProvinceCode]);

  return {
    provinces,
    wards,
    selectedProvinceCode,
    selectedWardCode,
    setSelectedProvinceCode,
    setSelectedWardCode,
  };
};

export default UseAddressVN;
