import PropTypes from 'prop-types';

const GoogleIcon = ({ width = 18, height = 18 }) => {
  return (
    <svg 
      width={width} 
      height={height} 
      viewBox="0 0 18 18" 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
    >
      <mask id="mask0_4253_9906" style={{ maskType: 'luminance' }} maskUnits="userSpaceOnUse" x="0" y="0" width="18" height="18">
        <rect width="18" height="18" fill="white"/>
      </mask>
      <g mask="url(#mask0_4253_9906)">
        <path fillRule="evenodd" clipRule="evenodd" d="M16.3551 7.53113H15.751V7.5H9.00098V10.5H13.2396C12.6212 12.2464 10.9596 13.5 9.00098 13.5C6.51585 13.5 4.50098 11.4851 4.50098 9C4.50098 6.51488 6.51585 4.5 9.00098 4.5C10.1481 4.5 11.1917 4.93275 11.9864 5.63963L14.1077 3.51825C12.7682 2.26987 10.9765 1.5 9.00098 1.5C4.8591 1.5 1.50098 4.85813 1.50098 9C1.50098 13.1419 4.8591 16.5 9.00098 16.5C13.1429 16.5 16.501 13.1419 16.501 9C16.501 8.49713 16.4492 8.00625 16.3551 7.53113Z" fill="#FFC107"/>
        <path fillRule="evenodd" clipRule="evenodd" d="M2.36328 5.50912L4.82741 7.31625C5.49416 5.6655 7.10891 4.5 8.99853 4.5C10.1457 4.5 11.1893 4.93275 11.9839 5.63962L14.1053 3.51825C12.7658 2.26987 10.974 1.5 8.99853 1.5C6.11778 1.5 3.61953 3.12637 2.36328 5.50912Z" fill="#FF3D00"/>
        <path fillRule="evenodd" clipRule="evenodd" d="M9.00012 16.5003C10.9374 16.5003 12.6976 15.7589 14.0285 14.5533L11.7072 12.589C10.9542 13.1594 10.0182 13.5003 9.00012 13.5003C7.04937 13.5003 5.39299 12.2564 4.76899 10.5205L2.32324 12.4049C3.56449 14.8338 6.08524 16.5003 9.00012 16.5003Z" fill="#4CAF50"/>
        <path fillRule="evenodd" clipRule="evenodd" d="M16.3531 7.53113H15.749V7.5H8.99902V10.5H13.2376C12.9406 11.3389 12.401 12.0623 11.705 12.5891C11.7054 12.5888 11.7058 12.5887 11.7061 12.5884L14.0274 14.5526C13.8631 14.7019 16.499 12.75 16.499 9C16.499 8.49713 16.4473 8.00625 16.3531 7.53113Z" fill="#1976D2"/>
      </g>
    </svg>
  );
};

GoogleIcon.propTypes = {
  width: PropTypes.number,
  height: PropTypes.number,
};

export default GoogleIcon;
