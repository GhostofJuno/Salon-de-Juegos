import control from "../assets/figma/control.png";

// Logo de la barra superior
export default function Marca() {
  return (
    <div className="pg-marca">
      <img src={control} alt="" width="47" height="34" />
      <span>PLAYGROUND!</span>
    </div>
  );
}
