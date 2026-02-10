// Utility functions for mathematical operations

// Generate Fibonacci series up to n terms
const generateFibonacci = (n) => {
  if (n === 0) return [0];
  if (n === 1) return [0, 1];
  
  const fib = [0, 1];
  for (let i = 2; i <= n; i++) {
    fib.push(fib[i-1] + fib[i-2]);
  }
  return fib;
};

// Check if a number is prime
const isPrime = (num) => {
  if (num <= 1) return false;
  if (num <= 3) return true;
  if (num % 2 === 0 || num % 3 === 0) return false;
  
  for (let i = 5; i * i <= num; i += 6) {
    if (num % i === 0 || num % (i + 2) === 0) return false;
  }
  return true;
};

// Get prime numbers from array
const getPrimesFromArray = (arr) => {
  return arr.filter(num => isPrime(num));
};

// Calculate GCD/HCF using Euclidean algorithm
const calculateGCD = (a, b) => {
  while (b !== 0) {
    const temp = b;
    b = a % b;
    a = temp;
  }
  return a;
};

// Calculate LCM using GCD
const calculateLCM = (a, b) => {
  return (a * b) / calculateGCD(a, b);
};

// Calculate HCF for array
const calculateArrayHCF = (arr) => {
  let result = arr[0];
  for (let i = 1; i < arr.length; i++) {
    result = calculateGCD(result, arr[i]);
  }
  return result;
};

// Calculate LCM for array
const calculateArrayLCM = (arr) => {
  let result = arr[0];
  for (let i = 1; i < arr.length; i++) {
    result = calculateLCM(result, arr[i]);
  }
  return result;
};

module.exports = {
  generateFibonacci,
  isPrime,
  getPrimesFromArray,
  calculateArrayHCF,
  calculateArrayLCM,
  calculateGCD,
  calculateLCM
};