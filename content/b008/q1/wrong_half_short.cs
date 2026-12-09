using System;
using Unit4.CollectionsLib;

public class Program
{
    public static bool IsArranged(Node<int> lst)
    {
        int len = 0;
        for (Node<int> p = lst; p != null; p = p.GetNext()) len++;
        if (len % 2 != 0) return false;
        int maxFirst = lst.GetValue();                   // the largest number in the first half
        Node<int> q = lst;
        for (int i = 1; i < len / 2; i++)
        {
            if (q.GetValue() > maxFirst) maxFirst = q.GetValue();
            q = q.GetNext();
        }
        for (; q != null; q = q.GetNext())               // q is at the start of the second half
            if (q.GetValue() <= maxFirst) return false;
        return true;
    }

    // ---- Given: do not change anything below this line ----

    // Do not change Main: it reads the test, calls your method and prints the result.
    public static void Main()
    {
        Node<int> lst = TestIO.ReadChain();
        Console.WriteLine(TestIO.Show(IsArranged(lst)));
        Console.Write(TestIO.Show(lst));                     // the chain must be kept
    }
}

// Reads the test's input and writes values the way the examples show them.
static class TestIO
{
    static string[] words;
    static int pos;

    public static int ReadInt()
    {
        if (words == null) words = Console.In.ReadToEnd().Split((char[])null, StringSplitOptions.RemoveEmptyEntries);
        return int.Parse(words[pos++]);
    }

    // n, then the n values of the chain from its first node (n = 0 is an empty chain: null)
    public static Node<int> ReadChain()
    {
        int n = ReadInt();
        Node<int> first = null, last = null;
        for (int i = 0; i < n; i++)
        {
            Node<int> node = new Node<int>(ReadInt());
            if (first == null) first = node;
            else last.SetNext(node);
            last = node;
        }
        return first;
    }

    // n, then the n values of the queue from its head to its tail
    public static Queue<int> ReadQueue()
    {
        int n = ReadInt();
        Queue<int> q = new Queue<int>();
        for (int i = 0; i < n; i++) q.Insert(ReadInt());
        return q;
    }

    public static string Show(bool b) { return b ? "true" : "false"; }

    // 4 -> 9 -> 1 -> null
    public static string Show(Node<int> lst)
    {
        System.Text.StringBuilder s = new System.Text.StringBuilder();
        for (int i = 0; lst != null; i++, lst = lst.GetNext())
        {
            if (i == 100000) return s + "... (the chain never ends: is there a cycle?)";
            s.Append(lst.GetValue()).Append(" -> ");
        }
        return s.Append("null").ToString();
    }

    // [5, 11, 6] from the head to the tail; the queue is left as it was
    public static string Show(Queue<int> q)
    {
        Queue<int> temp = new Queue<int>();
        System.Text.StringBuilder s = new System.Text.StringBuilder("[");
        while (!q.IsEmpty())
        {
            int x = q.Remove();
            if (!temp.IsEmpty()) s.Append(", ");
            s.Append(x);
            temp.Insert(x);
        }
        while (!temp.IsEmpty()) q.Insert(temp.Remove());
        return s.Append("]").ToString();
    }
}
