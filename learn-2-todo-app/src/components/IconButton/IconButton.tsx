import "./IconButton.css";

export function IconButton({
  onClick,
  children,
}: {
  onClick: () => void;
  children?: React.ReactNode;
}) {
  return (
    <div className="icon-button" onClick={onClick}>
      {children}
    </div>
  );
}
