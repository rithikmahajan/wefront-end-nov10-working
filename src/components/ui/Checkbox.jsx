import PropTypes from 'prop-types';

/**
 * Checkbox component with custom tick mark design
 * Matches Figma design specs
 */
const Checkbox = ({ 
  checked = false, 
  onChange, 
  id,
  name,
  className = '',
  size = 'default' // 'default' (20x20) or 'small' (use with CheckIcon only)
}) => {
  return (
    <div className="relative inline-flex items-center">
      <input
        type="checkbox"
        id={id}
        name={name}
        checked={checked}
        onChange={onChange}
        className="sr-only peer"
      />
      <label
        htmlFor={id}
        className={`cursor-pointer ${className}`}
      >
        {size === 'default' ? (
          <svg 
            width="20" 
            height="20" 
            viewBox="0 0 20 20" 
            fill="none" 
            xmlns="http://www.w3.org/2000/svg"
            className="transition-all"
          >
            <rect 
              x="0.5" 
              y="0.5" 
              width="19" 
              height="19" 
              rx="2.5" 
              stroke="#BCBCBC"
              className={checked ? 'stroke-black' : 'stroke-[#BCBCBC]'}
            />
            {checked && (
              <g clipPath="url(#clip0_4253_9890)">
                <path 
                  fillRule="evenodd" 
                  clipRule="evenodd" 
                  d="M8.63097 10.6863L6.67582 8.73415L5.11108 10.2959L8.63104 13.8104L14.8889 7.56229L13.3241 6L8.63097 10.6863Z" 
                  fill="#111111"
                />
              </g>
            )}
            <defs>
              <clipPath id="clip0_4253_9890">
                <rect width="9.77778" height="8" fill="white" transform="translate(5.11108 6)"/>
              </clipPath>
            </defs>
          </svg>
        ) : (
          <CheckIcon checked={checked} />
        )}
      </label>
    </div>
  );
};

/**
 * Standalone check icon (without box)
 * For use in lists, selected states, etc.
 */
export const CheckIcon = ({ width = 10, height = 8, className = '' }) => {
  return (
    <svg 
      width={width} 
      height={height} 
      viewBox="0 0 10 8" 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <g clipPath="url(#clip0_4253_9891)">
        <path 
          fillRule="evenodd" 
          clipRule="evenodd" 
          d="M3.51989 4.68626L1.56473 2.73415L0 4.2959L3.51996 7.81037L9.77778 1.56229L8.21305 0L3.51989 4.68626Z" 
          fill="#111111"
        />
      </g>
      <defs>
        <clipPath id="clip0_4253_9891">
          <rect width="9.77778" height="8" fill="white"/>
        </clipPath>
      </defs>
    </svg>
  );
};

Checkbox.propTypes = {
  checked: PropTypes.bool,
  onChange: PropTypes.func,
  id: PropTypes.string,
  name: PropTypes.string,
  className: PropTypes.string,
  size: PropTypes.oneOf(['default', 'small']),
};

CheckIcon.propTypes = {
  width: PropTypes.number,
  height: PropTypes.number,
  className: PropTypes.string,
};

export default Checkbox;
