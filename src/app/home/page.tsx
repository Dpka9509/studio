
"use client";

import { Mic, Phone, ShieldAlert, FileText, Play } from "lucide-react";
import { useRouter } from "next/navigation";
import { useAssistant } from "./layout";

export default function HomePage() {
  const router = useRouter();
  const { setIsAssistantOpen } = useAssistant();

  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-10rem)] bg-background p-4">
      <div className="home-container">
        
        {/* Top Button: Report */}
        <button 
            className="btn top"
            onClick={() => router.push('/add-experience')}
            aria-label="Report an experience"
        >
            <div className="flex flex-col items-center justify-center">
                <FileText className="h-8 w-8" />
                <span>Report</span>
            </div>
        </button>

        {/* Left Button: Microphone */}
        <button 
            className="btn left"
            aria-label="Use voice assistant"
            onClick={() => setIsAssistantOpen(true)}
        >
             <div className="flex flex-col items-center justify-center">
                <Mic className="h-8 w-8" />
                <span>Assistant</span>
            </div>
        </button>

        {/* Center Button: Active */}
        <button
            className="btn center"
            aria-label="Activate safety mode"
         >
            <div className="flex flex-col items-center justify-center">
                <Play className="w-10 h-10 mb-1" />
                <span className="text-lg tracking-wider">ACTIVE</span>
            </div>
         </button>

        {/* Right Button: Calling */}
        <button 
            className="btn right"
            onClick={() => window.location.href = 'tel:7906633967'}
            aria-label="Make an emergency call"
        >
            <div className="flex flex-col items-center justify-center">
                <Phone className="h-8 w-8" />
                <span>Call</span>
            </div>
        </button>

        {/* Bottom Button: Panic */}
        <button 
            className="btn bottom"
            onClick={() => router.push('/emergency')}
            aria-label="Activate panic button"
        >
            <div className="flex flex-col items-center justify-center">
                <ShieldAlert className="h-8 w-8" />
                <span>Panic</span>
            </div>
        </button>
      </div>
      <style jsx>{`
        .home-container {
          position: relative;
          width: 300px;
          height: 300px;
          margin: 50px auto;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .btn {
          position: absolute;
          width: 80px;
          height: 80px;
          border-radius: 50%;
          border: none;
          color: white;
          font-size: 14px;
          cursor: pointer;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          box-shadow: 0 4px 8px rgba(0,0,0,0.2);
          transition: transform 0.2s;
        }

        .btn:hover {
          transform: scale(1.1);
        }

        .btn > div > span {
            margin-top: 4px;
        }

        /* Center Button (Bigger + Highlighted) */
        .center {
          width: 110px;
          height: 110px;
          background-color: #ff5722; /* orange/red */
          font-size: 16px;
          font-weight: bold;
        }

        /* Surrounding Buttons */
        .top {
          top: 10px;
          left: 50%;
          transform: translateX(-50%);
          background-color: #2196f3; /* blue */
        }

        .bottom {
          bottom: 10px;
          left: 50%;
          transform: translateX(-50%);
          background-color: #f44336; /* red */
        }

        .left {
          left: 10px;
          top: 50%;
          transform: translateY(-50%);
          background-color: #4caf50; /* green */
        }

        .right {
          right: 10px;
          top: 50%;
          transform: translateY(-50%);
          background-color: #9c27b0; /* purple */
        }
      `}</style>
    </div>
  );
}
