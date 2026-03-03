const Hero = () => {
  return (
    <header className="w-full flex justify-center items-center flex-col">
      <nav className="w-full mb-10 pt-3" style={{
        display: "flex",
        justifyContent: "space-between",
        margin: '10px'
      }}>
        <img src="autosumm-app\src\assets\components\logo.svg" alt="" className="w-28 object-contain" />

        <button
          type="button"
          onClick={() => window.open("", "_blank")}
          className="black_btn"
        >
          About Us
        </button>
      </nav>
      <h1 className="head_text">
        Summarize and Generate Q&A with <br className="max-md:hidden" />
        <span className="orange_gradient ">SummarEase</span>
      </h1>
      <h2 className="desc">
        Simplify your reading with SummarEase, an open-source tool that transforms lengthy PDFs into clear and concise summaries and generates Q&A
      </h2>
    </header>
  );
};

export default Hero;
