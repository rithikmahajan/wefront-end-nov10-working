import { useState, useEffect } from "react";
import PropTypes from "prop-types";
import fastDelivery from "../assets/export.png";
import transfer from "../assets/exhange.png";
import customerSupport from "../assets/onlineMeet.png";
import nikeimg from "../assets/Nike.png";
import nikeShoeimg from "../assets/NikeShoe.png";
import salepic from "../assets/salepic.png";
import { categoryAPI } from "../services/apiEndpoints";

const Home = () => {
  return (
    <div className="max-h-full w-full relative z-0 ">
      <div>

 <div className="flex justify-between px-4 sm:px-6 md:px-8 lg:px-14">
        <p className="text-xl sm:text-2xl font-medium">Featured</p>
        <div className="flex gap-2 mb-4">
          <button className="hover:opacity-70 transition-opacity">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
            >
              <path
                d="M15.5256 18.966L8.55859 12L15.5256 5.03296"
                stroke="#9E9EA0"
                strokeWidth="1.5"
              />
            </svg>
          </button>
          <button className="hover:opacity-70 transition-opacity">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
            >
              <path
                d="M8.47461 18.966L15.4406 12L8.47461 5.03296"
                stroke="#9E9EA0"
                strokeWidth="1.5"
              />
            </svg>
          </button>
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 px-4 sm:px-6 md:px-8">
        <div className="flex flex-col gap-4">
          <img className="w-full rounded-lg" src={nikeimg} alt="nikeimg" />
          <p className="text-sm sm:text-base">Run The Court</p>
        </div>
        <div className="flex flex-col gap-4">
          <img className="w-full rounded-lg" src={nikeimg} alt="nikeimg" />
          <p className="text-sm sm:text-base">Run The Court</p>
        </div>
        <div className="flex flex-col gap-4">
          <img className="w-full rounded-lg" src={nikeimg} alt="nikeimg" />
          <p className="text-sm sm:text-base">Run The Court</p>
        </div>
      </div>

      </div>

      <div className="my-6 sm:my-8">

      <div className="flex justify-between px-4 sm:px-6 md:px-8 lg:px-14">
        <p className="text-xl sm:text-2xl font-medium">New Arrival</p>
        <div className="flex gap-2 mb-4">
          <button className="hover:opacity-70 transition-opacity">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
            >
              <path
                d="M15.5256 18.966L8.55859 12L15.5256 5.03296"
                stroke="#9E9EA0"
                strokeWidth="1.5"
              />
            </svg>
          </button>
          <button className="hover:opacity-70 transition-opacity">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
            >
              <path
                d="M8.47461 18.966L15.4406 12L8.47461 5.03296"
                stroke="#9E9EA0"
                strokeWidth="1.5"
              />
            </svg>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 px-4 sm:px-6 md:px-8">
        <Card />
        <Card />
        <Card />
      </div>

      </div>
      
      <div className="my-6 sm:my-8">

 <div className=" flex justify-between  mx-14">
        <p className=" text-2xl ml-5 font-medium">New Arrival</p>
        <div className=" flex gap-2 mb-4">
          <div>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
            >
              <path
                d="M15.5256 18.966L8.55859 12L15.5256 5.03296"
                stroke="#9E9EA0"
                stroke-width="1.5"
              />
            </svg>
            
          </div>
          <div className=" mr-16">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
            >
              <path
                d="M8.47461 18.966L15.4406 12L8.47461 5.03296"
                stroke="#9E9EA0"
                stroke-width="1.5"
              />
            </svg>
          </div>
        </div>
      </div>

      <div className=" flex  justify-center gap-4 ">

        <Card />
        <Card />
        <Card />

        
      </div>

      </div>
      <div className=" my-8">

 <div className=" flex justify-between  mx-14">
        <p className=" text-2xl ml-5 font-medium">New Arrival</p>
        <div className=" flex gap-2 mb-4">
          <div>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
            >
              <path
                d="M15.5256 18.966L8.55859 12L15.5256 5.03296"
                stroke="#9E9EA0"
                stroke-width="1.5"
              />
            </svg>
            
          </div>
          <div className=" mr-16">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
            >
              <path
                d="M8.47461 18.966L15.4406 12L8.47461 5.03296"
                stroke="#9E9EA0"
                stroke-width="1.5"
              />
            </svg>
          </div>
        </div>
      </div>

      <div className=" flex  justify-center gap-4 ">

        <Card />
        <Card />
        <Card />

        
      </div>

      </div>

      <div className=" my-10">

 <div className=" flex justify-between  mx-14">
        <p className=" text-2xl ml-5 font-medium">New Arrival</p>
        <div className=" flex gap-2 mb-4">
          <div>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
            >
              <path
                d="M15.5256 18.966L8.55859 12L15.5256 5.03296"
                stroke="#9E9EA0"
                stroke-width="1.5"
              />
            </svg>
            
          </div>
          <div className=" mr-16">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
            >
              <path
                d="M8.47461 18.966L15.4406 12L8.47461 5.03296"
                stroke="#9E9EA0"
                stroke-width="1.5"
              />
            </svg>
          </div>
        </div>
      </div>

      <div className=" flex  justify-center gap-4 ">

        <Card />
        <Card />
        <Card />
        
      </div>

      </div>


<SaleComponent />
     

<div className="flex flex-col items-center sm:flex-row justify-between gap-8 mt-16 px-4 mx-6">
  <div className="flex items-center gap-2">
    <div className="w-12 h-12 flex justify-center">
      <img
        className="w-full h-full object-contain"
        src={fastDelivery}
        alt="fastDelivery"
      />
    </div>
    <div className="flex flex-col text-center">
      <h2 className="text-lg font-medium">GLOBAL SHIPPING</h2>
      <p className="text-sm font-light text-gray-500">
        We offer fast and reliable free shipping <br /> options both within India,
        ensuring your <br /> order reaches you in a timely manner.
      </p>
    </div>
  </div>
  <div className="flex items-center gap-2">
    <div className="w-12 h-12 flex justify-center">
      <img
        className="w-full h-full object-contain"
        src={transfer}
        alt="transfer"
      />
    </div>
    <div className="flex flex-col text-center">
      <h2 className="text-lg font-medium">RISK-FREE PURCHASE</h2>
      <p className="text-sm font-light text-gray-500">
        We offer 4 days to exchange or return <br /> your product, ensuring a
        seamless <br /> shopping experience for our valued <br /> customers.
      </p>
    </div>
  </div>
  <div className="flex items-center gap-2">
    <div className="w-12 h-12 flex justify-center">
      <img
        className="w-full h-full object-contain"
        src={customerSupport}
        alt="customerSupport"
      />
    </div>
    <div className="flex flex-col text-center">
      <h2 className="text-lg font-medium">ONLINE ASSISTANCE</h2>
      <p className="text-sm font-light text-gray-500">
        Our friendly and knowledgeable customer <br /> support team is available
        to assist you <br /> with any queries.
      </p>
    </div>
  </div>
</div>
    </div>
  );
};



function Card(){
  return (
    <div className="flex flex-col relative gap-4 group">
      <img className="w-full rounded-lg" src={nikeShoeimg} alt="nikeShoeimg" />
      <button className="absolute top-3 right-3 bg-white rounded-full p-2 hover:bg-gray-100 transition-all shadow-md">
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 20 20" fill="none">
          <g clipPath="url(#clip0_760_8957)">
            <path d="M10.0005 17.5L16.9818 10.4188C17.7144 9.68612 18.126 8.69242 18.126 7.65628C18.126 6.62014 17.7144 5.62644 16.9818 4.89378C16.2491 4.16112 15.2554 3.74951 14.2193 3.74951C13.1831 3.74951 12.1894 4.16112 11.4568 4.89378L10.0005 6.25003L8.54427 4.89378C7.8116 4.16112 6.8179 3.74951 5.78176 3.74951C4.74563 3.74951 3.75193 4.16112 3.01926 4.89378C2.2866 5.62644 1.875 6.62014 1.875 7.65628C1.875 8.69242 2.2866 9.68612 3.01926 10.4188L10.0005 17.5Z" stroke="black" strokeLinecap="round" strokeLinejoin="round"/>
          </g>
          <defs>
            <clipPath id="clip0_760_8957">
              <rect width="20" height="20" fill="white"/>
            </clipPath>
          </defs>
        </svg>
      </button>
      <button className="absolute bottom-3 right-3 bg-white rounded-full p-2 hover:bg-gray-100 transition-all shadow-md">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="19" viewBox="0 0 16 19" fill="none">
          <path d="M13.9043 5.45386L14.54 18.3552H0.524414L1.16113 5.45386H13.9043Z" stroke="#14142B"/>
          <path d="M4.10937 8.06365L4.10938 4.42382C4.10938 3.51577 4.4701 2.64491 5.11219 2.00281C5.75428 1.36072 6.62514 1 7.5332 1C8.44125 1 9.31212 1.36072 9.95421 2.00281C10.5963 2.64491 10.957 3.51577 10.957 4.42382V8.06365" stroke="#14142B"/>
        </svg>
      </button>
    </div>
  )
}

const SaleComponent = () => {
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const response = await categoryAPI.getAll();
      const categoriesData = response.data?.data || response.data || [];
      setCategories(categoriesData);
      
      // Set first category as selected by default
      if (categoriesData.length > 0) {
        setSelectedCategory(categoriesData[0]._id || categoriesData[0].id);
      }
    } catch (error) {
      console.error("Error fetching categories:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCategoryClick = (categoryId) => {
    setSelectedCategory(categoryId);
  };

  return (
    <div className="my-8 sm:my-12 px-4 sm:px-6 md:px-8 lg:px-16">
       <div className="flex items-center justify-between">
        <h3 className="text-xl sm:text-2xl text-[#CA3327] font-medium">Sale</h3>
        <div className="flex gap-2 sm:gap-5 items-center">
          <button className="hover:opacity-70 transition-opacity">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M10.1592 13.9999C9.86049 13.9999 9.56649 13.8832 9.33316 13.6592L2.67383 6.99989L9.33316 0.340559C9.79049 -0.116775 10.5278 -0.116775 10.9852 0.340559C11.4425 0.797892 11.4425 1.53523 10.9852 1.99256L5.97316 6.99989L10.9805 12.0072C11.4378 12.4646 11.4378 13.2019 10.9805 13.6592C10.7518 13.8832 10.4532 13.9999 10.1592 13.9999Z" fill="#111111"/>
            </svg>
          </button>
          <button className="hover:opacity-70 transition-opacity">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M3.01488 13.6592C2.55754 13.2019 2.55754 12.4646 3.01488 12.0072L8.02221 6.99989L3.01488 1.99256C2.55754 1.53523 2.55754 0.797892 3.01488 0.340559C3.47221 -0.116775 4.20954 -0.116775 4.66688 0.340559L11.3262 6.99989L4.66688 13.6592C4.43821 13.8832 4.13954 13.9999 3.84087 13.9999C3.54221 13.9999 3.24821 13.8832 3.01488 13.6592Z" fill="#111111"/>
            </svg>
          </button>
        </div>
      </div>
     
      <div className="flex flex-wrap gap-3 sm:gap-4 mb-4 border-b border-[#CDCDCD] overflow-x-auto pb-2">
        {loading ? (
          <div className="flex space-x-4">
            <span className="text-gray-400 text-sm">Loading categories...</span>
          </div>
        ) : categories.length > 0 ? (
          categories.map((category) => (
            <span
              key={category._id || category.id}
              onClick={() => handleCategoryClick(category._id || category.id)}
              className={`cursor-pointer pb-2 transition-colors whitespace-nowrap text-sm sm:text-base ${
                selectedCategory === (category._id || category.id)
                  ? 'text-black border-b-2 border-black font-medium'
                  : 'text-[#767676] hover:text-black'
              }`}
            >
              {category.name || category.title}
            </span>
          ))
        ) : (
          <span className="text-gray-400 text-sm">No categories available</span>
        )}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-2">
        <SaleCard label="Running" />
        <SaleCard label="Football" />
        <SaleCard label="Basketball" />
      </div>
    </div>
  );
};

function SaleCard({ label }) {
  return (
    <div className="flex flex-col relative group overflow-hidden rounded-lg">
      <img className="w-full h-64 sm:h-80 object-cover transition-transform duration-300 group-hover:scale-105" src={salepic} alt={label} />
      <button className="px-3 py-2 sm:px-4 sm:py-2 rounded-2xl bg-white text-black text-center text-xs sm:text-sm font-medium absolute bottom-4 sm:bottom-8 left-4 sm:left-6 hover:bg-black hover:text-white transition-colors shadow-md">{label}</button>
    </div>
  );
}

SaleCard.propTypes = {
  label: PropTypes.string.isRequired,
};

export default Home;
