import asyncio
import os

import httpx2
from mcp import ClientSession
from mcp.client.streamable_http import streamable_http_client


async def main():
    token = os.environ.get("TWIGGY_TOKEN")

    if not token:
        print("ERROR: Evaluation token is missing.")
        return

    async with httpx2.AsyncClient(
        headers={"Authorization": f"Bearer {token}"}
    ) as client:

        async with streamable_http_client(
            "http://127.0.0.1:8001/mcp",
            http_client=client
        ) as (read_stream, write_stream):

            async with ClientSession(
                read_stream, write_stream
            ) as session:

                await session.initialize()

                print("\nCONNECTED TO TWIGGY GENIE!")

                # Test 1: Discover all MCP tools
                result = await session.list_tools()

                print("\nTOOLS DISCOVERED:")
                for tool in result.tools:
                    print("-", tool.name)

                expected = {
                    "search_restaurants",
                    "get_menu",
                    "add_to_cart",
                    "view_cart",
                    "preview_order",
                    "place_order",
                    "track_order",
                    "cancel_order",
                }

                actual = {tool.name for tool in result.tools}

                print("\nTOOL DISCOVERY TEST:")
                print("PASS" if actual == expected else "FAIL")

                # Test 2: Reject empty confirmation ID
                safety = await session.call_tool(
                    "place_order",
                    arguments={"confirmation_id": ""}
                )

                print("\nCONFIRMATION SAFETY TEST:")
                for item in safety.content:
                    if hasattr(item, "text"):
                        print(item.text)

                print("\nMCP TEST COMPLETED.")


if __name__ == "__main__":
    asyncio.run(main())
