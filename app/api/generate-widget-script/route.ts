import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { getCompanion } from '@/lib/actions/companion.actions';

export async function POST(req: Request) {
    const supabase = createSupabaseServerClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        return new NextResponse(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
    }

    const { companionId, platform } = await req.json();

    if (!companionId) {
        return new NextResponse(JSON.stringify({ error: 'Companion ID is required' }), { status: 400 });
    }

    if (!platform) {
        return new NextResponse(JSON.stringify({ error: 'Platform is required' }), { status: 400 });
    }

    const companion = await getCompanion(companionId);

    if (!companion) {
        return new NextResponse(JSON.stringify({ error: 'Companion not found' }), { status: 404 });
    }

    // Ensure the logged-in user is the owner of the companion
    if (companion.author_id !== user.id) {
        return new NextResponse(JSON.stringify({ error: 'Forbidden: You do not own this companion' }), { status: 403 });
    }

    const widgetUrl = `${process.env.NEXT_PUBLIC_APP_URL}/embed-widget/companion/${companionId}`;

    let embedScript = '';

    switch (platform) {
        case 'html_js':
            embedScript = `
<div id="converso-widget-container" style="position: fixed; bottom: 20px; right: 20px; z-index: 1000;">
    <button id="converso-widget-button" style="background-color: #4CAF50; color: white; padding: 15px; border-radius: 50%; border: none; cursor: pointer; box-shadow: 0 2px 10px rgba(0,0,0,0.2); font-size: 24px; display: flex; align-items: center; justify-content: center; width: 60px; height: 60px;">
        💬
    </button>
    <iframe id="converso-widget-iframe" src="${widgetUrl}" style="display: none; border: none; position: absolute; bottom: 80px; right: 0; width: 350px; height: 500px; border-radius: 10px; box-shadow: 0 4px 20px rgba(0,0,0,0.3); background-color: white;" allow="microphone; wake-lock;"></iframe>
</div>

<script>
    (function() {
        const button = document.getElementById('converso-widget-button');
        const iframe = document.getElementById('converso-widget-iframe');

        if (button && iframe) {
            button.onclick = function() {
                if (iframe.style.display === 'none') {
                    iframe.style.display = 'block';
                } else {
                    iframe.style.display = 'none';
                }
            };
        }
    })();
</script>
            `;
            break;
        case 'nextjs':
            embedScript = `
// In your _app.tsx or layout.tsx (for App Router)
// For App Router (layout.tsx):
import Script from 'next/script';
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        <div id="converso-widget-container" style="position: fixed; bottom: 20px; right: 20px; z-index: 1000;">
          <button id="converso-widget-button" style="background-color: #4CAF50; color: white; padding: 15px; border-radius: 50%; border: none; cursor: pointer; box-shadow: 0 2px 10px rgba(0,0,0,0.2); font-size: 24px; display: flex; align-items: center; justify-content: center; width: 60px; height: 60px;">
            💬
          </button>
          <iframe id="converso-widget-iframe" src="${widgetUrl}" style="display: none; border: none; position: absolute; bottom: 80px; right: 0; width: 350px; height: 500px; border-radius: 10px; box-shadow: 0 4px 20px rgba(0,0,0,0.3); background-color: white;" allow="microphone; wake-lock;"></iframe>
        </div>
        <Script id="converso-widget-script" strategy="afterInteractive">
          {\`
            (function() {
                const button = document.getElementById('converso-widget-button');
                const iframe = document.getElementById('converso-widget-iframe');
                if (button && iframe) {
                    button.onclick = function() {
                        if (iframe.style.display === 'none') {
                            iframe.style.display = 'block';
                        } else {
                            iframe.style.display = 'none';
                        }
                    };
                }
            })();
          \`}
        </Script>
      </body>
    </html>
  );
}

// For Pages Router (_app.tsx):
// import Script from 'next/script';
// function MyApp({ Component, pageProps }) {
//   return (
//     <>
//       <Component {...pageProps} />
//       <div id="converso-widget-container" style="position: fixed; bottom: 20px; right: 20px; z-index: 1000;">
//         <button id="converso-widget-button" style="background-color: #4CAF50; color: white; padding: 15px; border-radius: 50%; border: none; cursor: pointer; box-shadow: 0 2px 10px rgba(0,0,0,0.2); font-size: 24px; display: flex; align-items: center; justify-content: center; width: 60px; height: 60px;">
//           💬
//         </button>
//         <iframe id="converso-widget-iframe" src="${widgetUrl}" style="display: none; border: none; position: absolute; bottom: 80px; right: 0; width: 350px; height: 500px; border-radius: 10px; box-shadow: 0 4px 20px rgba(0,0,0,0.3); background-color: white;" allow="microphone; wake-lock;"></iframe>
//       </div>
//       <Script id="converso-widget-script" strategy="afterInteractive">
//         {\`
//           (function() {
//               const button = document.getElementById('converso-widget-button');
//               const iframe = document.getElementById('converso-widget-iframe');
//               if (button && iframe) {
//                   button.onclick = function() {
//                       if (iframe.style.display === 'none') {
//                           iframe.style.display = 'block';
//                       } else {
//                           iframe.style.display = 'none';
//                       }
//                   };
//               }
//           })();
//         \`}
//       </Script>
//     </>
//   );
// }
            `;
            break;
        case 'react_vite':
            embedScript = `
// In your main App.jsx/tsx or index.html (for Vite)
// Option 1: Embed directly in public/index.html (recommended for simplicity)
/*
<div id="converso-widget-container" style="position: fixed; bottom: 20px; right: 20px; z-index: 1000;">
    <button id="converso-widget-button" style="background-color: #4CAF50; color: white; padding: 15px; border-radius: 50%; border: none; cursor: pointer; box-shadow: 0 2px 10px rgba(0,0,0,0.2); font-size: 24px; display: flex; align-items: center; justify-content: center; width: 60px; height: 60px;">
        💬
    </button>
    <iframe id="converso-widget-iframe" src="${widgetUrl}" style="display: none; border: none; position: absolute; bottom: 80px; right: 0; width: 350px; height: 500px; border-radius: 10px; box-shadow: 0 4px 20px rgba(0,0,0,0.3); background-color: white;" allow="microphone; wake-lock;"></iframe>
</div>

<script>
    (function() {
        const button = document.getElementById('converso-widget-button');
        const iframe = document.getElementById('converso-widget-iframe');
        if (button && iframe) {
            button.onclick = function() {
                if (iframe.style.display === 'none') {
                    iframe.style.display = 'block';
                } else {
                    iframe.style.display = 'none';
                }
            };
        }
    })();
</script>
*/

// Option 2: Create a React Component (e.g., WidgetEmbed.jsx/tsx)
import React, { useEffect, useRef } from 'react';
const WidgetEmbed = () => {
  const buttonRef = useRef(null);
  const iframeRef = useRef(null);
  useEffect(() => {
    const button = buttonRef.current;
    const iframe = iframeRef.current;
    if (button && iframe) {
      const handleClick = () => {
        if (iframe.style.display === 'none') {
          iframe.style.display = 'block';
        } else {
          iframe.style.display = 'none';
        }
      };
      button.addEventListener('click', handleClick);
      return () => button.removeEventListener('click', handleClick);
    }
  }, []);
  return (
    <div style={{ position: 'fixed', bottom: '20px', right: '20px', zIndex: 1000 }}>
      <button ref={buttonRef} style={{ backgroundColor: '#4CAF50', color: 'white', padding: '15px', borderRadius: '50%', border: 'none', cursor: 'pointer', boxShadow: '0 2px 10px rgba(0,0,0,0.2)', fontSize: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center', width: '60px', height: '60px' }}>
        💬
      </button>
      <iframe ref={iframeRef} src="${widgetUrl}" style={{ display: 'none', border: 'none', position: 'absolute', bottom: '80px', right: '0', width: '350px', height: '500px', borderRadius: '10px', boxShadow: '0 4px 20px rgba(0,0,0,0.3)', backgroundColor: 'white' }} allow="microphone; wake-lock;"></iframe>
    </div>
  );
};
export default WidgetEmbed;
// Then import and render <WidgetEmbed /> in your App.jsx/tsx
            `;
            break;
        case 'wordpress':
            embedScript = `
<!-- For WordPress, you can add this to your theme's functions.php or a custom plugin -->
<!-- Option 1: Add to theme's functions.php (less recommended for updates) -->
/*
function add_converso_widget_footer() {
    $widget_url = '${widgetUrl}';
    ?>
    <div id="converso-widget-container" style="position: fixed; bottom: 20px; right: 20px; z-index: 1000;">
        <button id="converso-widget-button" style="background-color: #4CAF50; color: white; padding: 15px; border-radius: 50%; border: none; cursor: pointer; box-shadow: 0 2px 10px rgba(0,0,0,0.2); font-size: 24px; display: flex; align-items: center; justify-content: center; width: 60px; height: 60px;">
            💬
        </button>
        <iframe id="converso-widget-iframe" src="<?php echo $widget_url; ?>" style="display: none; border: none; position: absolute; bottom: 80px; right: 0; width: 350px; height: 500px; border-radius: 10px; box-shadow: 0 4px 20px rgba(0,0,0,0.3); background-color: white;" allow="microphone; wake-lock;"></iframe>
    </div>

    <script type="text/javascript">
        (function() {
            const button = document.getElementById('converso-widget-button');
            const iframe = document.getElementById('converso-widget-iframe');
            if (button && iframe) {
                button.onclick = function() {
                    if (iframe.style.display === 'none') {
                        iframe.style.display = 'block';
                    } else {
                        iframe.style.display = 'none';
                    }
                };
            }
        })();
    </script>
    <?php
}
add_action('wp_footer', 'add_converso_widget_footer');
*/

<!-- Option 2: Use a Custom HTML Block/Plugin (e.g., "Insert Headers and Footers" plugin) -->
<!-- Place this HTML and SCRIPT directly into a footer script area or a custom HTML block that appears on all pages -->
<div id="converso-widget-container" style="position: fixed; bottom: 20px; right: 20px; z-index: 1000;">
    <button id="converso-widget-button" style="background-color: #4CAF50; color: white; padding: 15px; border-radius: 50%; border: none; cursor: pointer; box-shadow: 0 2px 10px rgba(0,0,0,0.2); font-size: 24px; display: flex; align-items: center; justify-content: center; width: 60px; height: 60px;">
        💬
    </button>
    <iframe id="converso-widget-iframe" src="${widgetUrl}" style="display: none; border: none; position: absolute; bottom: 80px; right: 0; width: 350px; height: 500px; border-radius: 10px; box-shadow: 0 4px 20px rgba(0,0,0,0.3); background-color: white;" allow="microphone; wake-lock;"></iframe>
</div>

<script>
    (function() {
        const button = document.getElementById('converso-widget-button');
        const iframe = document.getElementById('converso-widget-iframe');
        if (button && iframe) {
            button.onclick = function() {
                if (iframe.style.display === 'none') {
                    iframe.style.display = 'block';
                } else {
                    iframe.style.display = 'none';
                }
            };
        }
    })();
</script>
            `;
            break;
        default:
            embedScript = `<!-- Select a valid platform to generate the embed script. -->`;
            break;
    }

    return new NextResponse(JSON.stringify({ script: embedScript }), { status: 200 });
}
