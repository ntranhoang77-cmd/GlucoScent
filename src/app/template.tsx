import { ViewTransition, type ReactNode } from "react";

/** Chuyển trang mượt: trang cũ mờ đi, trang mới trượt nhẹ lên. Thanh điều hướng đứng yên. */
export default function Template({ children }: { children: ReactNode }) {
  return (
    <ViewTransition enter="page-in" exit="page-out" default="none">
      <div>{children}</div>
    </ViewTransition>
  );
}
