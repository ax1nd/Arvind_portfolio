import { useState, ChangeEvent, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Menu, X, ArrowUpRight, HelpCircle, Upload, Film } from "lucide-react";

export default function App() {
  // Mobile menu open state
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Selected services state for the question section
  const [selectedServices, setSelectedServices] = useState<string[]>([]);

  // Local background video URL (automatically defaults to premium red cyber-ambient video stream, supports instant drag & drop / local file connector)
  const [localVideoUrl, setLocalVideoUrl] = useState<string | null>(null);

  // Check if screen is mobile or tablet, or touch-capable device
  const [isMobileOrTablet, setIsMobileOrTablet] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      const isMobileSize = window.innerWidth < 1024;
      const isTouchOnly = "ontouchstart" in window || navigator.maxTouchPoints > 0;
      setIsMobileOrTablet(isMobileSize || isTouchOnly);
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Ref container for the background video element
  const videoRef = useRef<HTMLVideoElement | null>(null);
  
  // Track previous horizontal mouse coordinates to measure movement delta
  const prevXRef = useRef<number | null>(null);
  
  // High-precision target time reference to seek towards sequentially
  const targetTimeRef = useRef<number>(0);
  
  // Keep track of active stream seeks to avoid frame drop and seek-flooding
  const isSeekingRef = useRef<boolean>(false);

  // Synchronize target time position to current video playback location initially
  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      targetTimeRef.current = videoRef.current.currentTime;
    }
  };

  // Perform seek callback when previous action completes
  const handleSeeked = () => {
    const video = videoRef.current;
    if (!video) return;

    if (isMobileOrTablet) {
      // No manual seek correction on mobile/tablet
      isSeekingRef.current = false;
      return;
    }

    const duration = video.duration;
    if (!duration || isNaN(duration)) {
      isSeekingRef.current = false;
      return;
    }

    const currentTarget = targetTimeRef.current;
    if (Math.abs(video.currentTime - currentTarget) > 0.01) {
      video.currentTime = currentTarget;
    } else {
      isSeekingRef.current = false;
    }
  };

  // Handle play/pause once and loop behavior depending on device type
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (isMobileOrTablet) {
      video.loop = false;
      // Start video playback automatically on mobile/tablet (plays once to end and pauses)
      video.play().catch((err) => {
        console.log("Auto-playback on mobile/tablet failed or restricted:", err);
      });
    } else {
      video.loop = true;
      video.pause();
    }
  }, [isMobileOrTablet, localVideoUrl]);

  // React effect binding horizontal mouse move activity to playhead scrubbing
  useEffect(() => {
    if (isMobileOrTablet) return;

    const handleMouseMove = (e: MouseEvent) => {
      const video = videoRef.current;
      if (!video) return;

      const duration = video.duration;
      if (!duration || isNaN(duration)) return;

      const currentX = e.clientX;
      if (prevXRef.current === null) {
        prevXRef.current = currentX;
        return;
      }

      const delta = currentX - prevXRef.current;
      prevXRef.current = currentX;

      const SENSITIVITY = 0.8;
      const timeOffset = (delta / window.innerWidth) * SENSITIVITY * duration;

      // Increment/decrement target seek time and clamp strictly within bounds
      let nextTarget = targetTimeRef.current + timeOffset;
      if (nextTarget < 0) nextTarget = 0;
      if (nextTarget > duration) nextTarget = duration;
      targetTimeRef.current = nextTarget;

      // Handle seek execution safely
      if (!isSeekingRef.current) {
        isSeekingRef.current = true;
        video.currentTime = nextTarget;
      }
    };

    const handleMouseLeave = () => {
      // Release anchor point when cursor wanders off-screen to avoid teleporting jumps
      prevXRef.current = null;
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseleave", handleMouseLeave);
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, [isMobileOrTablet]);

  // File selection handler
  const handleVideoUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const objectUrl = URL.createObjectURL(file);
      setLocalVideoUrl(objectUrl);
      // Clean up previous tracking values for the new asset stream
      prevXRef.current = null;
      targetTimeRef.current = 0;
      isSeekingRef.current = false;
    }
  };

  // Available services
  const services = ["Video Editing", "Graphic Design", "Website"];

  // Toggle service selection
  const handleToggleService = (service: string) => {
    if (selectedServices.includes(service)) {
      setSelectedServices(selectedServices.filter((s) => s !== service));
    } else {
      setSelectedServices([...selectedServices, service]);
    }
  };

  // Nav menu links
  const navLinks = [
    { name: "Work", href: "#work" },
    { name: "About", href: "#about" },
    { name: "Contact", href: "#contact" }
  ];

  return (
    <div className="min-h-screen bg-[#E60000] text-white flex flex-col font-sans select-none antialiased relative">
      {/* Dynamic Background Video spanning the entire webpage */}
      <div className="fixed inset-0 w-full h-full z-0 overflow-hidden pointer-events-none">
        <video
          ref={videoRef}
          key={localVideoUrl || "default"}
          muted
          playsInline
          preload="auto"
          onSeeked={handleSeeked}
          onLoadedMetadata={handleLoadedMetadata}
          className="absolute inset-0 w-full h-full object-cover object-right md:object-right opacity-100"
        >
          {localVideoUrl && <source src={localVideoUrl} type="video/mp4" />}
          <source src="https://www.image2url.com/r2/default/videos/1781443099399-9ec16177-d85e-41e0-9ac3-7ac115109372.mp4" type="video/mp4" />
          <source src="/assets/video.mp4" type="video/mp4" />
          <source src="/video.mp4" type="video/mp4" />
        </video>
      </div>

      {/* Dynamic Header */}
      <header className="sticky top-0 z-50 bg-transparent px-6 py-4 md:px-12 lg:px-16">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          {/* Logo / Brand Name from the image */}
          <motion.a 
            href="#"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="text-xl md:text-2xl font-bold tracking-wider uppercase flex items-center gap-2 cursor-pointer hover:opacity-90"
          >
            Arvind.
          </motion.a>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-8">
            {navLinks.map((link, idx) => (
              <motion.a
                key={link.name}
                href={link.href}
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: idx * 0.1 }}
                className="text-lg font-medium uppercase tracking-wider relative group py-1"
              >
                <span>{link.name}</span>
                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-white transition-all duration-300 group-hover:w-full" />
              </motion.a>
            ))}
            <motion.button
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.4, duration: 0.5 }}
              className="border border-white text-white px-5 py-2 uppercase tracking-widest text-sm font-bold rounded-none hover:bg-white hover:text-[#E60000] transition-colors"
            >
              Get In Touch
            </motion.button>
          </nav>

          {/* Mobile Hamburguer Toggle */}
          <div className="md:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-1 focus:outline-none hover:bg-white/10 rounded-lg transition-colors"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X size={26} /> : <Menu size={26} />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer Navigation */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-[#CC0000]/95 backdrop-blur-md border-b border-white/10 relative z-50"
          >
            <nav className="flex flex-col p-6 gap-4">
              {navLinks.map((link) => (
                <a
                  key={link.name}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-lg font-medium uppercase tracking-widest py-2 border-b border-white/5 last:border-b-0"
                >
                  {link.name}
                </a>
              ))}
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="w-full text-center border border-white text-white py-3 uppercase tracking-widest text-sm font-bold mt-2 hover:bg-white hover:text-[#E60000] transition-colors"
              >
                Get In Touch
              </button>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hero Section Container with Transparent Background */}
      <div className="relative flex-grow flex items-center w-full bg-transparent z-10">
        {/* Hero Content Grid */}
        <main className="relative z-10 flex-grow max-w-7xl mx-auto w-full px-6 py-12 md:py-20 md:px-12 lg:px-16 grid grid-cols-1 md:grid-cols-2 gap-12 lg:gap-16 items-start">
          
          {/* Left Side: Dynamic Content Panel */}
          <div className="flex flex-col items-start w-full gap-5 md:gap-6">
            
            {/* Main Title & Bracket Description Panel */}
            <div className="w-full flex flex-col gap-4">
              
              {/* Headline matching image size and single sans-serif bold style */}
              <motion.h1
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, ease: "easeOut" }}
                className="text-4xl md:text-5xl lg:text-[4.2rem] leading-none font-bold tracking-tight uppercase"
              >
                Crafting <br className="hidden md:block"/>
                Digital <br className="md:hidden"/>
                Mythos.
              </motion.h1>

              {/* Bracketed subtitled lines precisely inspired by Image 1 */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4, duration: 1 }}
                className="text-sm md:text-base lg:text-lg uppercase tracking-wider leading-relaxed text-white/95 max-w-xl font-medium"
              >
                <div className="border-l-2 border-white/20 pl-4 py-1 flex flex-col gap-2">
                  <p className="flex items-center gap-1.5">
                    <span className="opacity-40"></span>
                    <span>All the pieces fit, the vision is clear.</span>
                  </p>
                  <p className="pl-3.5">
                    Stories built, frame by frame.
                </p>
                <p className="flex items-center gap-1.5 pl-3.5">
                  <span>A new identity, shaped in the digital shade.</span>
                  <span className="opacity-40"></span>
                </p>
              </div>
            </motion.div>
          </div>

          {/* Interactive Question Section inspired by Image 2 */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.8 }}
            className="w-full xl:max-w-xl mt-2 md:mt-3 pt-5 border-t border-white/10"
          >
            {/* Header matches styling of Image 2 */}
            <h3 className="text-3xl md:text-4xl lg:text-[2.5rem] font-bold tracking-normal text-white">
              What sort of service?
            </h3>
            <p className="text-white/70 text-base md:text-lg italic mt-1 pb-6">
              Select all that apply
            </p>

            {/* Service Filter / Multi-Select interactive buttons */}
            <div className="flex flex-wrap gap-3 md:gap-4 my-2">
              {services.map((service) => {
                const isSelected = selectedServices.includes(service);
                return (
                  <motion.button
                    key={service}
                    role="checkbox"
                    aria-checked={isSelected}
                    onClick={() => handleToggleService(service)}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className={`
                      px-6 py-2.5 rounded-full text-base md:text-lg font-semibold tracking-wider uppercase cursor-pointer transition-all duration-200 border-2
                      ${isSelected 
                        ? "bg-white text-[#E60000] border-white shadow-xl" 
                        : "bg-transparent text-white border-white/60 hover:border-white hover:bg-white/10"
                      }
                    `}
                  >
                    {service}
                  </motion.button>
                );
              })}
            </div>

            {/* Instruction / Dynamic Feedback underneath */}
            <div className="mt-6 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-white opacity-80 animate-pulse" />
              <p className="text-xs md:text-sm tracking-wider uppercase text-white/60 italic">
                {selectedServices.length > 0 ? (
                  <span>
                    Selected: <strong className="text-white normal-case not-italic">{selectedServices.join(", ")}</strong>. Tap to clear.
                  </span>
                ) : (
                  "Please click to select services above."
                )}
              </p>
            </div>
          </motion.div>
        </div>

        {/* Right Side: Empty for now (creates modern artistic asymmetric layout) */}
        <div className="hidden md:flex flex-col items-center justify-center min-h-[300px] border-l border-white/5 opacity-5 p-12">
          {/* Kept structurally empty per user request */}
          <div className="text-center">
            <span className="text-white font-mono text-xs uppercase tracking-widest block mb-2">[ INTENTIONALLY BLANK ]</span>
            <div className="w-10 h-[1px] bg-white mx-auto"></div>
          </div>
        </div>
      </main>
    </div>

      {/* Decorative Minimalist Bottom Info Bar */}
      <footer className="mt-auto px-6 py-6 md:px-12 lg:px-16 z-20 bg-transparent">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4 text-xs tracking-widest text-white/50 uppercase font-medium">
          <div className="flex flex-col sm:flex-row items-center gap-4">
            <span>&copy; {new Date().getFullYear()} Digital Mythos. Built Frame by Frame.</span>
            {/* Sleek inline file connector for testing locally */}
            <label className="cursor-pointer bg-white/10 hover:bg-white text-white hover:text-[#E60000] hover:scale-105 transition-all duration-200 px-3 py-1 rounded-sm flex items-center gap-1.5 uppercase tracking-widest font-mono text-[10px] font-semibold border border-white/20">
              <Film size={12} />
              <span>{localVideoUrl ? "Connected" : "Connect Video Asset"}</span>
              <input
                type="file"
                accept="video/mp4,video/webm,video/mov"
                onChange={handleVideoUpload}
                className="hidden"
              />
            </label>
          </div>
          <div className="flex gap-6">
            <a href="#privacy" className="hover:text-white transition-colors">Privacy</a>
            <a href="#terms" className="hover:text-white transition-colors">Terms</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
