/* Original generic geometric icons for this public demo, not vendor assets. */
window.TopActionDemoIcons=Object.fromEntries(Object.entries({
search:'<circle cx="10" cy="10" r="6"/><path d="m14.5 14.5 6 6"/>',
more:'<circle cx="12" cy="5" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="12" cy="19" r="1"/>'
}).map(([key,shape])=>[key,'data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#191b19" stroke-width="2" stroke-linecap="round">'+shape+'</svg>')]));
