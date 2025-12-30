import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Task Card Demo | Hackathon Todo App',
  description: 'Interactive 3D Task Cards with hover effects and visual feedback',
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