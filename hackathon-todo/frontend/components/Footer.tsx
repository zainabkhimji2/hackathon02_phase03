import Link from 'next/link';

const Footer = () => {
  return (
    <footer className="bg-gray-800 text-white py-12">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <h3 className="text-lg font-semibold mb-4">Todo Manager</h3>
            <p className="text-gray-300 text-sm">
              A productivity tool to help you organize tasks and manage your time effectively.
            </p>
          </div>

          <div>
            <h4 className="text-md font-medium mb-4">Features</h4>
            <ul className="space-y-2 text-sm text-gray-300">
              <li><Link href="/tasks" className="hover:text-white transition-colors">Task Management</Link></li>
              <li><Link href="/profile" className="hover:text-white transition-colors">Profile Settings</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-md font-medium mb-4">Resources</h4>
            <ul className="space-y-2 text-sm text-gray-300">
              <li><a href="#" className="hover:text-white transition-colors">Help Center</a></li>
              <li><a href="#" className="hover:text-white transition-colors">FAQ</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Privacy Policy</a></li>
              <li><Link href="/terms" className="hover:text-white transition-colors">Terms of Service</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-md font-medium mb-4">Connect</h4>
            <ul className="space-y-2 text-sm text-gray-300">
              <li><Link href="/contact" className="hover:text-white transition-colors">Contact Us</Link></li>
              <li><Link href="/community" className="hover:text-white transition-colors">Community</Link></li>
              <li><Link href="/support" className="hover:text-white transition-colors">Support</Link></li>
              <li><Link href="/github" className="hover:text-white transition-colors">GitHub</Link></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-700 mt-8 pt-8 text-center text-sm text-gray-400">
          <p>© {new Date().getFullYear()} Todo Manager. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;