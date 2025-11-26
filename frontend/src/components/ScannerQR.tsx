import { Html5QrcodeScanner } from "html5-qrcode";
import { useEffect, useRef, useState } from "react";

type Props = {};

function ScannerQR({}: Props) {
  const scannerRef = useRef<Html5QrcodeScanner | null>(null);
  const [initializing, setInitializing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [responseMessage, setResponseMessage] = useState<string | null>(null);
  const [responseSuccess, setResponseSuccess] = useState<boolean | null>(null);
  const [loadingResponse, setLoadingResponse] = useState(false);
  const [runKey, setRunKey] = useState(0);

  const apiBase = import.meta.env.VITE_API_URL ?? "http://127.0.0.1:5000";

  useEffect(() => {
    let active = true;

    async function stopAllVideoStreams() {
      try {
        const videos = Array.from(
          document.querySelectorAll("video")
        ) as HTMLVideoElement[];
        videos.forEach((v) => {
          try {
            const s = v.srcObject as MediaStream | null;
            if (s) s.getTracks().forEach((t) => t.stop());
          } catch (e) {
            // ignore
          }
          // remove video element to avoid leftover UI
          if (v.parentNode) v.parentNode.removeChild(v);
        });
      } catch (e) {
        // ignore
      }
    }

    async function initScanner() {
      const container = document.getElementById("reader");
      if (!container) return;

      // stop any running video streams and remove old video elements
      await stopAllVideoStreams();

      // Si existe una instancia global previa (HMR), limpiarla
      const globalAny = window as any;
      if (globalAny.__html5qrcode_scanner) {
        try {
          await globalAny.__html5qrcode_scanner.clear();
        } catch (e) {
          // ignore
        }
        try {
          // remove any injected container content
          container.innerHTML = "";
        } catch (e) {
          // ignore
        }
        globalAny.__html5qrcode_scanner = undefined;
      }

      // Si hay una instancia previa en ref, limpiarla primero
      if (scannerRef.current) {
        try {
          await scannerRef.current.clear();
        } catch (e) {
          // ignore
        }
        scannerRef.current = null;
        container.innerHTML = "";
      }

      const scanner = new Html5QrcodeScanner(
        "reader",
        {
          fps: 10,
          qrbox: 300,
        },
        false
      );
      scannerRef.current = scanner;
      // expose globally so HMR/remounts can clear it
      try {
        (window as any).__html5qrcode_scanner = scanner;
      } catch (e) {
        // ignore
      }

      const success = (result: string) => {
        // limpiar la instancia antes de usar el resultado (evita cámaras abiertas)
        scanner
          .clear()
          .then(() => {
            // perform API request with the scanned result
            performRequest(result);
          })
          .catch((err) => {
            console.warn("Error clearing scanner after success:", err);
            performRequest(result);
          });
      };

      const error = (err: unknown) => {
        console.warn(err);
      };

      // Sólo renderizar si el componente sigue montado
      if (active) {
        try {
          setInitializing(true);
          // small delay to ensure DOM painted (helps HMR/fast remount cases)
          setTimeout(() => {
            try {
              scanner.render(success, error);
              // initialized
            } catch (e: any) {
              console.error("scanner.render threw:", e);
              setErrorMessage(String(e));
            } finally {
              setInitializing(false);
            }
          }, 50);
        } catch (e: any) {
          console.error("initScanner error:", e);
          setErrorMessage(String(e));
          setInitializing(false);
        }
      }
    }

    initScanner();

    return () => {
      active = false;
      const globalAny = window as any;
      if (scannerRef.current) {
        scannerRef.current
          .clear()
          .catch((e) => console.warn("Error clearing scanner on unmount:", e))
          .finally(() => {
            scannerRef.current = null;
            try {
              const el = document.getElementById("reader");
              if (el) el.innerHTML = "";
            } catch (e) {
              // ignore
            }
          });
      }
      // also try to clear any global instance
      if (globalAny.__html5qrcode_scanner) {
        try {
          globalAny.__html5qrcode_scanner
            .clear()
            .catch(() => {})
            .finally(() => {
              globalAny.__html5qrcode_scanner = undefined;
            });
        } catch (e) {
          globalAny.__html5qrcode_scanner = undefined;
        }
      }
      // stop any stray video streams
      stopAllVideoStreams().catch(() => {});
    };
  }, [runKey]);

  async function performRequest(qrResult: string) {
    setLoadingResponse(true);
    setResponseMessage(null);
    setResponseSuccess(null);

    const token = localStorage.getItem("token");
    if (!token) {
      setResponseMessage("Usuario no autenticado");
      setResponseSuccess(false);
      setLoadingResponse(false);
      return;
    }

    try {
      const url = `${apiBase}/api/scan?url=${encodeURIComponent(qrResult)}`;
      const res = await fetch(url, {
        method: "POST",
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: "",
      });

      if (res.ok) {
        setResponseMessage("Entrada registrada exitosamente");
        setResponseSuccess(true);
      } else if (res.status === 401) {
        setResponseMessage("Usuario no autenticado");
        setResponseSuccess(false);
      } else if (res.status === 400 || res.status === 422) {
        setResponseMessage("URL inválida o error de lectura");
        setResponseSuccess(false);
      } else if (res.status >= 500) {
        setResponseMessage("Error interno del servidor");
        setResponseSuccess(false);
      } else {
        const data = await res.json().catch(() => ({}));
        const msg =
          (data && (data.message || data.error)) || `Error ${res.status}`;
        setResponseMessage(String(msg));
        setResponseSuccess(false);
      }
    } catch (e: any) {
      console.error("Network error performing scan request:", e);
      setResponseMessage("URL inválida o error de lectura");
      setResponseSuccess(false);
    } finally {
      setLoadingResponse(false);
    }
  }

  // Handle accept / restart scanning
  function handleAccept() {
    // reset response and result and re-run init
    setResponseMessage(null);
    setResponseSuccess(null);
    setErrorMessage(null);
    setRunKey((k) => k + 1);
  }

  return (
    <>
      {responseMessage ? (
        <div style={{ width: "100%" }}>
          <div
            style={{
              background: responseSuccess ? "#e6ffed" : "#ffe6e6",
              color: responseSuccess ? "#0a6b2d" : "#8b0000",
              padding: 12,
              borderRadius: 6,
              textAlign: "center",
              fontWeight: 700,
            }}
          >
            {responseMessage}
          </div>

          <div style={{ marginTop: 12, textAlign: "center" }}>
            <button
              onClick={handleAccept}
              style={{
                padding: "8px 12px",
                borderRadius: 6,
                cursor: "pointer",
              }}
            >
              Aceptar
            </button>
          </div>
        </div>
      ) : (
        <div>
          {errorMessage && (
            <div style={{ color: "#ffb4b4", marginBottom: 8 }}>
              {errorMessage}
            </div>
          )}
          {initializing && (
            <div style={{ color: "#ddd", marginBottom: 8 }}>
              Inicializando lector...
            </div>
          )}
          {loadingResponse && (
            <div style={{ color: "#ddd", marginBottom: 8 }}>Registrando...</div>
          )}
          <div
            className="container"
            id="reader"
            style={{ minHeight: 260, borderRadius: 6 }}
          ></div>
        </div>
      )}
    </>
  );
}

export default ScannerQR;
