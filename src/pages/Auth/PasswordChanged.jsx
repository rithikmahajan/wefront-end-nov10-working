
import { Link, useNavigate } from "react-router";


const PasswordChanged = () => {


  const navigate = useNavigate();



  return (
    <div className="w-full min-h-screen flex justify-center items-center py-8 sm:py-12 md:py-16 px-4">
      <div className="w-full sm:w-4/5 md:w-3/5 lg:w-2/5 xl:w-2/6 rounded-xl bg-white shadow-[-10px_-10px_30px_4px_rgba(0,0,0,0.1),_10px_10px_30px_4px_rgba(45,78,255,0.15)] p-4 sm:p-6">
        <div className="flex flex-col justify-center mt-3 sm:mt-5 mx-3 sm:mx-5 gap-2 sm:gap-3">
          <h1 className="text-xl sm:text-2xl md:text-3xl font-bold">Your password has been changed</h1>

          <p className="text-xs sm:text-sm">
            Welcome back! Discover now!
          </p>

          <button 
            onClick={() => navigate('/')}
            className="px-6 sm:px-8 py-2.5 sm:py-3 mt-2 sm:mt-3 mx-2 sm:mx-4 md:mx-6 font-semibold text-center text-sm sm:text-base rounded-3xl shadow-md text-white bg-black hover:bg-gray-800 transition-colors"
          >
           Continue
          </button>
        </div>
      </div>
    </div>
  );
};

export default PasswordChanged;
