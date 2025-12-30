import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Task Form Demo',
  description: 'Demo of the TaskForm component with Vanish Input and react-hook-form',
};

export default function DemoLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div>
      {children}
    </div>
  );
}