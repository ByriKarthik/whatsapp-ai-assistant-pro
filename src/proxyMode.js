let proxyMode = false;

function enableProxy() {
  proxyMode = true;
}

function disableProxy() {
  proxyMode = false;
}

function isProxyEnabled() {
  return proxyMode;
}

module.exports = {
  enableProxy,
  disableProxy,
  isProxyEnabled,
};
