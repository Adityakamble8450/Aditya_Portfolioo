import React from "react";
import { FaPaperPlane } from "react-icons/fa";

const SubmitButton = ({ disabled = false }) => {
  return (
    <button
      disabled={disabled}
      type="submit"
      className="h-[3rem] w-[8rem] bg-gray-900 text-white rounded-full outline-none transition-all flex justify-center items-center gap-2 group focus:scale-110 hover:scale-110 active:scale-105 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {disabled ? "Sending..." : "Submit"}
      <FaPaperPlane className="opacity-70 group-hover:translate-x-1 transition" />
    </button>
  );
};

export default SubmitButton;
