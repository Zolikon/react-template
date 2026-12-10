import { FieldState } from "./GameContext";

type NumberCardProps = {
    number: number;
    state: FieldState;
}

const NumberCard = ({ number, state }: NumberCardProps) => {

    function style() {
        switch (state) {
            case FieldState.NOT_DRAWN:
                return "text-stone-800"
            case FieldState.DRAWN:
                return "bg-gray-600 text-stone-200";
            case FieldState.WINNER:
                return "bg-green-600 text-stone-200";
            default:
                return "";

        }

    }

    return <div className={`font-bold border-2 rounded w-[18%] h-[2rem] p-1 text-center ${style()}`}>
        {number}
    </div>
}

export default NumberCard;