import volumeOn from "../../assets/imgs/volume_up.png";
import volumeOff from "../../assets/imgs/volume_off.png";
import "./VolumeControl.css";

type Props = {
    volume: number;
    muted: boolean;
    onVolumeChange: (volume: number) => void;
    onToggleMute: () => void;
};

export default function VolumeControl({
    volume,
    muted,
    onVolumeChange,
    onToggleMute,
}: Props) {
    return (
        <div className="audio-volume-control">
            <button
                type="button"
                className="audio-volume-toggle"
                aria-label={muted ? "音声をオンにする" : "音声をミュートする"}
                aria-pressed={muted}
                onClick={onToggleMute}
            >
                <img src={muted ? volumeOff : volumeOn} alt="" />
            </button>

            <label className="audio-volume-label">
                音量
                <input
                    aria-label="音量"
                    type="range"
                    min="0"
                    max="1"
                    step="0.01"
                    value={volume}
                    onChange={(event) => onVolumeChange(Number(event.target.value))}
                />
            </label>
        </div>
    );
}
