type Props = {};
import ScannerQR from "../components/ScannerQR";

function RegistroEntradas({}: Props) {
  return (
    <div className="app-container">
      <ScannerQR />
    </div>
  );
}

export default RegistroEntradas;
