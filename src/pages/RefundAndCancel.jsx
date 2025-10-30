import React from "react";

const RefundAndCancel = () => {
  return (
    <div className="max-w-4xl mx-auto py-6 sm:py-8 md:py-10 px-4 sm:px-6 md:px-8 bg-gray-50 min-h-screen">
      <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-6 sm:mb-8 text-gray-900">Cancellation and refund</h1>
      <div className="bg-white rounded-lg shadow-md p-4 sm:p-6 md:p-8">
        <h3 className="text-base sm:text-lg md:text-xl mb-4 sm:mb-6 text-gray-800">
          YORA APPARELS PRIVATE LIMITED believes in helping its customers as far
          as possible and has therefore a liberal cancellation policy. Under
          this policy:
        </h3>
        <ul className="list-disc pl-4 sm:pl-6 space-y-3 sm:space-y-4 text-sm sm:text-base text-gray-700">
          <li>
            Cancellations will be considered only if the request is made within
            2 days of placing the order. However, the cancellation request may
            not be entertained if the orders have been communicated to the
            vendors/merchants and they have initiated the process of shipping
            them.
          </li>
          <li>
            YORA APPARELS PRIVATE LIMITED does not accept cancellation requests
            for products that are stated as not refundable. However,
            refund/replacement can be made if the customer establishes that the
            quality of product delivered is not good.
          </li>
          <li>
            In case of receipt of damaged or defective items please report the
            same to our Customer Service team. The request will, however, be
            entertained once the merchant has checked and determined the same at
            his own end. This should be reported within 2 days of receipt of the
            products.
          </li>
          <li>
            In case you feel that the product received is not as shown on the
            site or as per your expectations, you must bring it to the notice of
            our customer service within 2 days of receiving the product. The
            Customer Service Team after looking into your complaint will take an
            appropriate decision.
          </li>
          <li>
            In case of complaints regarding products that come with a warranty
            from manufacturers, please refer the issue to them
          </li>
          <li>
            In case of any Refunds approved by the YORA APPARELS PRIVATE
            LIMITED, it’ll take 6-8 days for the refund to be processed to the
            end customer.
          </li>
        </ul>
      </div>
    </div>
  );
};

export default RefundAndCancel;
