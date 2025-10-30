import PropTypes from 'prop-types';

const AppleIcon = ({ width = 14, height = 18 }) => {
  return (
    <svg 
      width={width} 
      height={height} 
      viewBox="0 0 14 18" 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
    >
      <mask id="mask0_4253_9915" style={{ maskType: 'luminance' }} maskUnits="userSpaceOnUse" x="0" y="0" width="14" height="18">
        <rect width="13.6289" height="18" fill="white"/>
      </mask>
      <g mask="url(#mask0_4253_9915)">
        <path fillRule="evenodd" clipRule="evenodd" d="M11.3077 9.44604C11.3006 8.1558 11.8898 7.18197 13.0823 6.46479C12.4151 5.51908 11.4071 4.99877 10.0762 4.89682C8.81621 4.79838 7.43912 5.62455 6.93513 5.62455C6.40276 5.62455 5.18183 4.93197 4.22355 4.93197C2.2431 4.96361 0.138428 6.49643 0.138428 9.61479C0.138428 10.5359 0.308789 11.4874 0.649512 12.4695C1.10381 13.7597 2.74354 16.9238 4.45425 16.871C5.34864 16.8499 5.9804 16.2417 7.14454 16.2417C8.27318 16.2417 8.8588 16.871 9.85612 16.871C11.581 16.8464 13.0646 13.9706 13.4976 12.6769C11.1835 11.5976 11.3077 9.51284 11.3077 9.44604L11.3077 9.44604ZM9.29671 3.67383C10.2656 2.53477 10.1769 1.49766 10.1485 1.125C9.29316 1.17422 8.30294 1.70156 7.73862 2.35195C7.11751 3.04805 6.75194 3.90937 6.83002 4.87969C7.75636 4.95 8.60107 4.47891 9.29671 3.67383Z" fill="black"/>
      </g>
    </svg>
  );
};

AppleIcon.propTypes = {
  width: PropTypes.number,
  height: PropTypes.number,
};

export default AppleIcon;
