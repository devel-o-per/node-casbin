// Test for typescript:S7773 - Prefer Number.parseInt over parseInt
// This test pins the CURRENT behavior at src/util/ip.ts:253

import { ip } from '../../src/util/ip';

describe('ip.cidrSubnet parseInt behavior', () => {
  test('IPv4 CIDR subnet parsing with parseInt', () => {
    // Test the current behavior at line 250 and 253
    const result = ip.cidrSubnet('192.168.1.0/24');
    expect(result.contains('192.168.1.0')).toBe(true);
    expect(result.contains('192.168.1.100')).toBe(true);
    expect(result.contains('192.168.2.0')).toBe(false);
  });

  test('IPv6 CIDR subnet parsing with parseInt', () => {
    // Test IPv6 CIDR parsing
    const result = ip.cidrSubnet('fd00::/8');
    expect(result.contains('fd00::1')).toBe(true);
    expect(result.contains('fd00::ff')).toBe(true);
    expect(result.contains('fe80::1')).toBe(false);
  });

  test('CIDR subnet with minimum prefix length', () => {
    // /32 for IPv4, /128 for IPv6
    const ipv4Result = ip.cidrSubnet('192.168.1.1/32');
    expect(ipv4Result.contains('192.168.1.1')).toBe(true);
    expect(ipv4Result.contains('192.168.1.2')).toBe(false);
  });

  test('IPv6 subnet with /128 prefix', () => {
    const ipv6Result = ip.cidrSubnet('::1/128');
    expect(ipv6Result.contains('::1')).toBe(true);
    expect(ipv6Result.contains('::2')).toBe(false);
  });
});
