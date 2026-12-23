import { useLoading } from "../context/useLoading";

export default function Loading() {
  const { ready } = useLoading();
  return <div className="loader">
    <div className="brand">KR<span>.</span></div>
    <div role="status">Loading Karan’s portfolio</div>
    <button onClick={ready}>Skip intro →</button>
  </div>;
}

