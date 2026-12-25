export default function PauseModal({ onResume, onLobby, onRestart }) {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-6">
      <div
        role="dialog"
        aria-label="Game paused"
        className="w-full max-w-[330px] rounded-2xl bg-gradient-to-b from-[#fff6b3] via-[#f2c94c] to-[#a86d06] p-[7px] shadow-[0_18px_45px_rgba(0,0,0,0.9),0_0_30px_rgba(255,217,74,0.55),inset_0_2px_4px_rgba(255,255,255,0.95)]"
      >
        <div className="rounded-[10px] border-2 border-[#6e4200]/70 bg-[radial-gradient(circle_at_50%_22%,#2159bd,#06163d)] p-5 text-center text-white shadow-[inset_0_4px_20px_rgba(0,0,0,0.65)]">
          <h2 className="label-outline mb-4 text-2xl font-black italic tracking-wide text-[#ffd94a]">GAME PAUSED</h2>
          <button
            type="button"
            onClick={onResume}
            className="label-outline mb-2.5 w-full rounded-xl border-2 border-[#ffd94a] bg-gradient-to-b from-[#3f7be0] to-[#123175] py-3 font-black text-white shadow"
          >
            Resume
          </button>
          <button
            type="button"
            onClick={onLobby}
            className="mb-2.5 w-full rounded-xl border-2 border-[#fff3b0] bg-gradient-to-b from-[#ffe26a] to-[#e0a81b] py-3 font-black text-[#132f6e] shadow"
          >
            Back to Lobby
          </button>
          <button
            type="button"
            onClick={onRestart}
            className="w-full rounded-xl border border-white/25 bg-white/10 py-3 font-bold text-white hover:bg-white/20"
          >
            Quit and start over
          </button>
        </div>
      </div>
    </div>
  );
}
