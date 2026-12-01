import React from 'react';
import {
  Instagram,
  Phone,
  Mail,
  Youtube,
  Twitter,
  Facebook,
  Linkedin,
  Globe,
  MessageCircle,
  Send,
} from 'lucide-react';

interface SocialIconProps {
  platform: string;
  className?: string;
}

export function SocialIcon({ platform, className = 'w-4 h-4' }: SocialIconProps) {
  switch (platform.toLowerCase()) {
    case 'instagram':
      return <Instagram className={className} />;
    case 'whatsapp':
      return <MessageCircle className={className} />;
    case 'youtube':
      return <Youtube className={className} />;
    case 'twitter':
    case 'x':
      return <Twitter className={className} />;
    case 'facebook':
      return <Facebook className={className} />;
    case 'linkedin':
      return <Linkedin className={className} />;
    case 'telegram':
    case 'send':
      return <Send className={className} />;
    case 'email':
    case 'mail':
      return <Mail className={className} />;
    case 'phone':
    case 'mobile':
      return <Phone className={className} />;
    default:
      return <Globe className={className} />;
  }
}
