import { Html5QrcodeScanner } from "html5-qrcode";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

type Props = {};

function ScannerQR({}: Props) {
  const [scanResult, setScanResult] = useState(null);

  const navigate = useNavigate();

  useEffect(() => {
    const scanner = new Html5QrcodeScanner(
      "reader",
      {
        fps: 10,
        qrbox: 250,
      },
      false
    );
    scanner.render(success, error);

    function success(result: any): void {
      scanner.clear();
      setScanResult(result);
    }

    function error(err: unknown): void {
      console.warn(err);
    }
  }, []);

  return (
    <>
      {scanResult ? (
        <div>
          <h1>Entrada registrada exitosamente</h1>
          <button onClick={() => navigate("/registro-entradas")}>
            Aceptar
          </button>
        </div>
      ) : (
        <div className="container" id="reader"></div>
      )}
    </>
  );
}

export default ScannerQR;
