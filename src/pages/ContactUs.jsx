import React from 'react'

const ContactUs = () => {
  return (
    <div className="min-h-screen px-4 sm:px-6 md:px-8 py-8 sm:py-12">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-6 sm:mb-8 text-center">Contact Us</h1>
        <div className="bg-white rounded-lg shadow-md p-6 sm:p-8 space-y-6">
          <div>
            <h2 className="text-lg sm:text-xl font-semibold mb-2">Office Address</h2>
            <p className="text-sm sm:text-base text-gray-700 leading-relaxed">
              FORUM DLF CYBER CITY, PHASE 3, SECTOR 24, DLF QE, Dlf Qe, Gurgaon - 122002, Haryana
            </p>
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-semibold mb-2">Email</h2>
            <p className="text-sm sm:text-base text-gray-700">
              <a href="mailto:support@yoraa.co.in" className="text-blue-600 hover:underline">
                support@yoraa.co.in
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ContactUs