const ScrollNowBtn = () => {
  return (
    <button className="group flex items-center gap-4 text-xs font-semibold uppercase tracking-[0.2em] text-gray-400 hover:text-gray-800 transition-colors duration-300">
            Scroll Now
            {/* Custom Long Thin Arrow SVG */}
            <svg 
              className="w-12 h-3 text-gray-400 group-hover:text-gray-800 transition-colors duration-300 transform group-hover:translate-x-2" 
              viewBox="0 0 50 10" 
              fill="none" 
              xmlns="http://www.w3.org/2000/svg"
            >
              <path d="M0 5H48M48 5L44 1M48 5L44 9" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
  )
}

export default ScrollNowBtn
