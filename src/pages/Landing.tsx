import { motion } from 'framer-motion';
import { 
  Check, X, Users, Shield, Globe, 
  Car, Package, Fingerprint, FileText, BarChart3,
  Calendar, DollarSign, ArrowRight
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card, CardHeader, CardContent } from '../components/ui/Card';

const pricingTiers = [
  {
    name: 'Starter',
    price: 10000,
    currency: 'MVR',
    period: 'one-time',
    description: 'Perfect for small organizations',
    supportPeriod: '3 months support',
    features: [
      'Up to 25 employees',
      'Basic employee management',
      'Attendance tracking',
      'Leave management',
      'Basic reports',
      'Email support',
      '5GB storage',
      '3 months post-sales customization',
    ],
    excludedFeatures: [
      'Biometric integration',
      'Expatriate management',
      'Driving licence tracking',
      'Council assets management',
      'Advanced analytics',
      'Priority support',
      'Custom branding',
    ],
    popular: false,
  },
  {
    name: 'Professional',
    price: 20000,
    currency: 'MVR',
    period: 'one-time',
    description: 'Ideal for growing organizations',
    supportPeriod: '6 months support',
    features: [
      'Up to 100 employees',
      'Full employee management',
      'Attendance with biometric sync',
      'Leave & overtime management',
      'Payroll processing',
      'Advanced reports & analytics',
      'Expatriate management',
      'Driving licence tracking',
      'Council assets management',
      'Priority email support',
      '25GB storage',
      'Mobile app access',
      '6 months post-sales customization',
    ],
    excludedFeatures: [
      'Unlimited employees',
      'Custom integrations',
      'Dedicated account manager',
      'On-premise deployment',
      'Custom branding',
    ],
    popular: true,
  },
  {
    name: 'Enterprise',
    price: 30000,
    currency: 'MVR',
    period: 'one-time',
    description: 'For large organizations',
    supportPeriod: '1 year support',
    features: [
      'Unlimited employees',
      'Complete HRMS suite',
      'Multi-location support',
      'Advanced biometric integration',
      'Custom workflows',
      'API access',
      'White-label solution',
      'Dedicated account manager',
      '24/7 phone support',
      'Unlimited storage',
      'On-premise deployment option',
      'Custom integrations',
      'Training & onboarding',
      'SLA guarantee',
      '1 year post-sales customization',
    ],
    excludedFeatures: [],
    popular: false,
  },
];

const features = [
  {
    icon: Users,
    title: 'Employee Management',
    description: 'Complete employee lifecycle management with profiles, contracts, and performance tracking',
  },
  {
    icon: Fingerprint,
    title: 'Biometric Attendance',
    description: 'Support for ZKTeco, Suprema, Hikvision devices with automatic sync',
  },
  {
    icon: Globe,
    title: 'Expatriate Management',
    description: 'Track passports, visas, work permits with automatic expiry reminders',
  },
  {
    icon: Car,
    title: 'Driving Licence Tracking',
    description: 'Monitor driving licences, expiry dates, and driver history',
  },
  {
    icon: Package,
    title: 'Council Assets',
    description: 'Manage asset assignments, returns, and maintenance schedules',
  },
  {
    icon: Calendar,
    title: 'Leave Management',
    description: 'Automated leave requests, approvals, and balance tracking',
  },
  {
    icon: DollarSign,
    title: 'Payroll Processing',
    description: 'Automated payroll with allowances, deductions, and tax calculations',
  },
  {
    icon: BarChart3,
    title: 'Advanced Reports',
    description: 'Comprehensive analytics and exportable reports in PDF, Excel, CSV',
  },
  {
    icon: Shield,
    title: 'Document Management',
    description: 'Secure digital personnel files with Cloudinary integration',
  },
];

const featureComparison = [
  { feature: 'Employee Management', starter: true, professional: true, enterprise: true },
  { feature: 'Attendance Tracking', starter: true, professional: true, enterprise: true },
  { feature: 'Biometric Integration', starter: false, professional: true, enterprise: true },
  { feature: 'Leave Management', starter: true, professional: true, enterprise: true },
  { feature: 'Payroll Processing', starter: false, professional: true, enterprise: true },
  { feature: 'Expatriate Management', starter: false, professional: true, enterprise: true },
  { feature: 'Driving Licence Tracking', starter: false, professional: true, enterprise: true },
  { feature: 'Council Assets Management', starter: false, professional: true, enterprise: true },
  { feature: 'Advanced Reports', starter: false, professional: true, enterprise: true },
  { feature: 'API Access', starter: false, professional: false, enterprise: true },
  { feature: 'Custom Integrations', starter: false, professional: false, enterprise: true },
  { feature: 'White-label Solution', starter: false, professional: false, enterprise: true },
  { feature: 'Dedicated Support', starter: false, professional: false, enterprise: true },
  { feature: 'On-premise Deployment', starter: false, professional: false, enterprise: true },
];

export const Landing = () => {
  const getDisplayPrice = (price: number) => {
    return price;
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary-600 via-primary-700 to-primary-800 text-white">
        <div className="absolute inset-0 bg-black opacity-10"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-32">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center"
          >
            <div className="flex justify-center mb-8">
              <img 
                src="/logo.jfif" 
                alt="Nadella Council HRMS" 
                className="w-24 h-24 object-contain"
              />
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6">
              Nadella Council HRMS
            </h1>
            <p className="text-xl sm:text-2xl text-primary-100 mb-8 max-w-3xl mx-auto">
              Enterprise-grade Human Resource Management System designed for government and council organizations
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button 
                size="lg" 
                variant="primary"
                onClick={() => window.location.href = '/login'}
              >
                Get Started Free
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
              <Button 
                size="lg" 
                variant="secondary"
                onClick={() => document.getElementById('pricing')?.scrollIntoView({ behavior: 'smooth' })}
              >
                View Pricing
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-secondary-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl sm:text-4xl font-bold text-secondary-900 mb-4">
              Powerful Features for Modern HR
            </h2>
            <p className="text-lg text-secondary-600 max-w-2xl mx-auto">
              Everything you need to manage your workforce efficiently and compliantly
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className="h-full hover:shadow-lg transition-shadow">
                  <CardContent className="p-6">
                    <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center mb-4">
                      <feature.icon className="w-6 h-6 text-primary-600" />
                    </div>
                    <h3 className="text-xl font-semibold text-secondary-900 mb-2">
                      {feature.title}
                    </h3>
                    <p className="text-secondary-600">
                      {feature.description}
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl sm:text-4xl font-bold text-secondary-900 mb-4">
              One-Time Payment Pricing
            </h2>
            <p className="text-lg text-secondary-600 max-w-2xl mx-auto mb-8">
              Choose the plan that fits your organization's needs with included post-sales support
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {pricingTiers.map((tier, index) => (
              <motion.div
                key={tier.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className={`relative ${tier.popular ? 'scale-105' : ''}`}
              >
                {tier.popular && (
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                    <span className="bg-primary-600 text-white text-sm font-semibold px-4 py-1 rounded-full">
                      Most Popular
                    </span>
                  </div>
                )}
                <Card className={`h-full ${tier.popular ? 'border-2 border-primary-600 shadow-xl' : ''}`}>
                  <CardHeader className="text-center pb-4">
                    <h3 className="text-2xl font-bold text-secondary-900">{tier.name}</h3>
                    <p className="text-secondary-600 mt-2">{tier.description}</p>
                    <div className="mt-6">
                      <span className="text-5xl font-bold text-secondary-900">
                        {getDisplayPrice(tier.price).toLocaleString()}
                      </span>
                      <span className="text-secondary-600"> {tier.currency}</span>
                      <p className="text-sm text-primary-600 mt-1">
                        One-time payment • {tier.supportPeriod}
                      </p>
                    </div>
                  </CardHeader>
                  <CardContent className="p-6">
                    <Button 
                      className={`w-full mb-6 ${tier.popular ? 'bg-primary-600 text-white hover:bg-primary-700' : 'bg-white text-secondary-900 border border-secondary-300 hover:bg-secondary-50'}`}
                      onClick={() => window.location.href = '/login'}
                    >
                      Get Started
                    </Button>
                    
                    <div className="space-y-3">
                      {tier.features.map((feature) => (
                        <div key={feature} className="flex items-start gap-3">
                          <Check className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                          <span className="text-sm text-secondary-700">{feature}</span>
                        </div>
                      ))}
                      {tier.excludedFeatures.map((feature) => (
                        <div key={feature} className="flex items-start gap-3 opacity-50">
                          <X className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                          <span className="text-sm text-secondary-700">{feature}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Feature Comparison Table */}
      <section className="py-20 bg-secondary-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl sm:text-4xl font-bold text-secondary-900 mb-4">
              Compare Features
            </h2>
            <p className="text-lg text-secondary-600">
              See what's included in each plan
            </p>
          </motion.div>

          <div className="bg-white rounded-xl shadow-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-secondary-100">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-secondary-900">
                      Feature
                    </th>
                    <th className="px-6 py-4 text-center text-sm font-semibold text-secondary-900">
                      Starter
                    </th>
                    <th className="px-6 py-4 text-center text-sm font-semibold text-primary-600 bg-primary-50">
                      Professional
                    </th>
                    <th className="px-6 py-4 text-center text-sm font-semibold text-secondary-900">
                      Enterprise
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-secondary-200">
                  {featureComparison.map((row, index) => (
                    <tr key={row.feature} className={index % 2 === 0 ? 'bg-white' : 'bg-secondary-50'}>
                      <td className="px-6 py-4 text-sm text-secondary-900 font-medium">
                        {row.feature}
                      </td>
                      <td className="px-6 py-4 text-center">
                        {row.starter ? (
                          <Check className="w-5 h-5 text-green-600 mx-auto" />
                        ) : (
                          <X className="w-5 h-5 text-red-600 mx-auto" />
                        )}
                      </td>
                      <td className="px-6 py-4 text-center bg-primary-50">
                        {row.professional ? (
                          <Check className="w-5 h-5 text-green-600 mx-auto" />
                        ) : (
                          <X className="w-5 h-5 text-red-600 mx-auto" />
                        )}
                      </td>
                      <td className="px-6 py-4 text-center">
                        {row.enterprise ? (
                          <Check className="w-5 h-5 text-green-600 mx-auto" />
                        ) : (
                          <X className="w-5 h-5 text-red-600 mx-auto" />
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* Payment Information */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl sm:text-4xl font-bold text-secondary-900 mb-4">
              Flexible Payment Options
            </h2>
            <p className="text-lg text-secondary-600">
              Choose the payment method that works best for your organization
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Card>
              <CardContent className="p-6 text-center">
                <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CreditCard className="w-8 h-8 text-primary-600" />
                </div>
                <h3 className="text-xl font-semibold text-secondary-900 mb-2">Credit Card</h3>
                <p className="text-secondary-600 text-sm mb-4">
                  Pay securely with Visa, MasterCard, or American Express
                </p>
                <ul className="text-sm text-secondary-700 space-y-2">
                  <li>Instant activation</li>
                  <li>Auto-renewal option</li>
                  <li>Secure SSL encryption</li>
                </ul>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6 text-center">
                <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Bank className="w-8 h-8 text-primary-600" />
                </div>
                <h3 className="text-xl font-semibold text-secondary-900 mb-2">Bank Transfer</h3>
                <p className="text-secondary-600 text-sm mb-4">
                  Direct bank transfer for enterprise customers
                </p>
                <ul className="text-sm text-secondary-700 space-y-2">
                  <li>Invoice-based billing</li>
                  <li>Net-30 payment terms</li>
                  <li>Multi-year contracts</li>
                </ul>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6 text-center">
                <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <FileText className="w-8 h-8 text-primary-600" />
                </div>
                <h3 className="text-xl font-semibold text-secondary-900 mb-2">Government PO</h3>
                <p className="text-secondary-600 text-sm mb-4">
                  Accept government purchase orders
                </p>
                <ul className="text-sm text-secondary-700 space-y-2">
                  <li>PO-based invoicing</li>
                  <li>Extended payment terms</li>
                  <li>Dedicated support</li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-primary-600 to-primary-700 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">
              Ready to Transform Your HR Operations?
            </h2>
            <p className="text-xl text-primary-100 mb-8">
              One-time payment with included post-sales support
            </p>
            <Button 
              size="lg"
              variant="primary"
              onClick={() => window.location.href = '/login'}
            >
              Get Started
              <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
            <p className="mt-4 text-sm text-primary-200">
              One-time payment • Includes post-sales support • Contact for details
            </p>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-secondary-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between mb-8">
            <div className="flex items-center space-x-3 mb-6 md:mb-0">
              <img 
                src="/logo.jfif" 
                alt="Nadella Council HRMS" 
                className="w-12 h-12 object-contain"
              />
              <div>
                <h3 className="text-lg font-semibold">Nadella Council HRMS</h3>
                <p className="text-sm text-secondary-400">Human Resource Management</p>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <p className="text-secondary-400 text-sm">
                Enterprise-grade Human Resource Management System for government and council organizations.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Product</h4>
              <ul className="space-y-2 text-sm text-secondary-400">
                <li><a href="#features" className="hover:text-white">Features</a></li>
                <li><a href="#pricing" className="hover:text-white">Pricing</a></li>
                <li><a href="#" className="hover:text-white">Security</a></li>
                <li><a href="#" className="hover:text-white">Integrations</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Company</h4>
              <ul className="space-y-2 text-sm text-secondary-400">
                <li><a href="#" className="hover:text-white">About</a></li>
                <li><a href="#" className="hover:text-white">Blog</a></li>
                <li><a href="#" className="hover:text-white">Careers</a></li>
                <li><a href="#" className="hover:text-white">Contact</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Support</h4>
              <ul className="space-y-2 text-sm text-secondary-400">
                <li><a href="#" className="hover:text-white">Help Center</a></li>
                <li><a href="#" className="hover:text-white">Documentation</a></li>
                <li><a href="#" className="hover:text-white">Status</a></li>
                <li><a href="#" className="hover:text-white">Terms of Service</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-secondary-800 mt-8 pt-8 text-center text-sm text-secondary-400">
            <p>© 2024 Nadella Council. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

// Add missing icons
const CreditCard = ({ className }: { className?: string }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
  </svg>
);

const Bank = ({ className }: { className?: string }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
  </svg>
);
