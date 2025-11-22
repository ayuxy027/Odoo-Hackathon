import { Link } from "react-router-dom"

interface AnimatedMaskButtonProps {
  to: string
  children: React.ReactNode
}

export const AnimatedMaskButton = ({
  to,
  children,
}: AnimatedMaskButtonProps) => {
  return (
    <Link to={to}>
      <div className="relative w-fit h-[50px] overflow-hidden border border-indigo-600 rounded-lg transition-all duration-500 hover:shadow-lg hover:shadow-indigo-500/50 group">
        {/* Mask text overlay - changes color on hover */}
        <span className="absolute inset-0 flex items-center justify-center font-bold text-sm tracking-wide z-10 pointer-events-none text-indigo-600 group-hover:text-white transition-colors duration-700">
          {children}
        </span>

        {/* Animated button with mask */}
        <button
          type="button"
          className="w-full h-full px-8 font-bold text-sm tracking-wide text-white bg-indigo-600 cursor-pointer border-none mask-button"
          style={{
            WebkitMask:
              'url("https://raw.githubusercontent.com/robin-dela/css-mask-animation/master/img/nature-sprite.png")',
            mask: 'url("https://raw.githubusercontent.com/robin-dela/css-mask-animation/master/img/nature-sprite.png")',
            WebkitMaskSize: "2300% 100%",
            maskSize: "2300% 100%",
            WebkitMaskPosition: "100% 0",
            maskPosition: "100% 0",
          }}
        >
          {children}
        </button>
      </div>
    </Link>
  )
}
